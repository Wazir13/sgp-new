import React, { useState, useRef } from 'react';
import { Upload, FileText, Users, Download, Image } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import './Certificate.css';

const CertificateGenerator = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [studentData, setStudentData] = useState([]);
  const [subject, setSubject] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [signature1, setSignature1] = useState(null);
  const [signature2, setSignature2] = useState(null);
  const [faculty1Name, setFaculty1Name] = useState('');
  const [faculty1Designation, setFaculty1Designation] = useState('');
  const [faculty2Name, setFaculty2Name] = useState('');
  const [faculty2Designation, setFaculty2Designation] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [parseError, setParseError] = useState('');
  const [generatedCertificates, setGeneratedCertificates] = useState([]);

  const fileInputRef = useRef(null);
  const signature1Ref = useRef(null);
  const signature2Ref = useRef(null);

  // Actual certificate templates from HTML files
  const certificateTemplates = [
    {
      id: 0,
      name: 'Certificate Template 1',
      type: 'Professional',
      color: 'blue',
      htmlFile: 'c1.html',
      description: 'Modern design with wave patterns'
    },
    {
      id: 1,
      name: 'Certificate Template 2',
      type: 'Classic',
      color: 'green',
      htmlFile: 'c2.html',
      description: 'Traditional certificate layout'
    },
    {
      id: 2,
      name: 'Certificate Template 3',
      type: 'Elegant',
      color: 'purple',
      htmlFile: 'c3.html',
      description: 'Elegant design with borders'
    },
    {
      id: 3,
      name: 'Certificate Template 4',
      type: 'Modern',
      color: 'red',
      htmlFile: 'c4.html',
      description: 'Contemporary minimalist style'
    }
  ];

  // File parsing function for both Excel and CSV
  const parseFile = (file) => {
    return new Promise((resolve, reject) => {
      const fileExtension = file.name.split('.').pop().toLowerCase();
      
      if (fileExtension === 'csv') {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            if (results.errors.length > 0) {
              reject(new Error('CSV parsing error: ' + results.errors[0].message));
            } else {
              resolve(results.data);
            }
          },
          error: (error) => {
            reject(new Error('CSV parsing error: ' + error.message));
          }
        });
      } else if (['xlsx', 'xls'].includes(fileExtension)) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            // Convert to object format with headers
            if (jsonData.length > 0) {
              const headers = jsonData[0];
              const rows = jsonData.slice(1);
              const result = rows.map(row => {
                const obj = {};
                headers.forEach((header, index) => {
                  obj[header] = row[index] || '';
                });
                return obj;
              });
              resolve(result);
            } else {
              reject(new Error('Excel file is empty'));
            }
          } catch (error) {
            reject(new Error('Excel parsing error: ' + error.message));
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        reject(new Error('Unsupported file format. Please upload CSV or Excel files.'));
      }
    });
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setParseError('');
    setFile(file);

    try {
      const data = await parseFile(file);
      
      // Validate that the data has required columns
      if (data.length === 0) {
        throw new Error('File is empty');
      }

      // Check for required columns (name and email)
      const firstRow = data[0];
      const hasName = Object.keys(firstRow).some(key => 
        key.toLowerCase().includes('name') || 
        key.toLowerCase().includes('student')
      );
      const hasEmail = Object.keys(firstRow).some(key => 
        key.toLowerCase().includes('email') || 
        key.toLowerCase().includes('mail')
      );

      if (!hasName || !hasEmail) {
        throw new Error('File must contain columns with "name" and "email" (or similar variations)');
      }

      // Normalize the data structure
      const normalizedData = data.map((row, index) => {
        const nameKey = Object.keys(row).find(key => 
          key.toLowerCase().includes('name') || 
          key.toLowerCase().includes('student')
        );
        const emailKey = Object.keys(row).find(key => 
          key.toLowerCase().includes('email') || 
          key.toLowerCase().includes('mail')
        );
        
        return {
          id: index + 1,
          name: row[nameKey] || '',
          email: row[emailKey] || '',
          rollNo: row['Roll No'] || row['RollNo'] || row['roll_no'] || row['rollno'] || '',
          ...row // Include all other columns
        };
      }).filter(student => student.name && student.email); // Filter out empty rows

      setStudentData(normalizedData);
    } catch (error) {
      setParseError(error.message);
      setStudentData([]);
    }
  };

  const handleSignatureUpload = (event, signatureNumber) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (signatureNumber === 1) {
          setSignature1(e.target.result);
        } else {
          setSignature2(e.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const calculateFontSize = (text, maxSize = 24, minSize = 12) => {
    const length = text.length;
    if (length <= 50) return maxSize;
    if (length <= 100) return maxSize - 4;
    if (length <= 150) return maxSize - 8;
    return Math.max(minSize, maxSize - 12);
  };

  // Function to load HTML template
  const loadHTMLTemplate = async (templateId) => {
    try {
      const template = certificateTemplates.find(t => t.id === templateId);
      if (!template) throw new Error('Template not found');
      
      const response = await fetch(`/src/Certificate/${template.htmlFile}`);
      if (!response.ok) throw new Error('Failed to load template');
      
      return await response.text();
    } catch (error) {
      console.error('Error loading template:', error);
      throw error;
    }
  };

  // Function to replace placeholders in HTML
  const replaceTemplatePlaceholders = (htmlContent, studentData, customMessage, faculty1Name, faculty1Designation, faculty2Name, faculty2Designation, signature1, signature2) => {
    let modifiedHTML = htmlContent;
    
    // Replace student name
    modifiedHTML = modifiedHTML.replace(/\{\{STUDENT_NAME\}\}/g, studentData.name);
    modifiedHTML = modifiedHTML.replace(/\[Student Name\]/g, studentData.name);
    modifiedHTML = modifiedHTML.replace(/\{\{student_name\}\}/g, studentData.name);
    
    // Replace custom message
    modifiedHTML = modifiedHTML.replace(/\{\{CUSTOM_MESSAGE\}\}/g, customMessage);
    modifiedHTML = modifiedHTML.replace(/\[Your custom message.*?\]/g, customMessage);
    modifiedHTML = modifiedHTML.replace(/\{\{subject_message\}\}/g, customMessage);
    
    // Replace faculty 1
    modifiedHTML = modifiedHTML.replace(/\{\{FACULTY_1_NAME\}\}/g, faculty1Name);
    modifiedHTML = modifiedHTML.replace(/\{\{faculty1_name\}\}/g, faculty1Name);
    modifiedHTML = modifiedHTML.replace(/\[Faculty Name 1\]/g, faculty1Name);
    
    modifiedHTML = modifiedHTML.replace(/\{\{FACULTY_1_DESIGNATION\}\}/g, faculty1Designation);
    modifiedHTML = modifiedHTML.replace(/\{\{faculty1_designation\}\}/g, faculty1Designation);
    modifiedHTML = modifiedHTML.replace(/\[Designation\]/g, faculty1Designation);
    
    // Replace faculty 2
    modifiedHTML = modifiedHTML.replace(/\{\{FACULTY_2_NAME\}\}/g, faculty2Name);
    modifiedHTML = modifiedHTML.replace(/\{\{faculty2_name\}\}/g, faculty2Name);
    modifiedHTML = modifiedHTML.replace(/\[Faculty Name 2\]/g, faculty2Name);
    
    modifiedHTML = modifiedHTML.replace(/\{\{FACULTY_2_DESIGNATION\}\}/g, faculty2Designation);
    modifiedHTML = modifiedHTML.replace(/\{\{faculty2_designation\}\}/g, faculty2Designation);
    
    return modifiedHTML;
  };

  // Function to generate PDF from HTML
  const generatePDFFromHTML = async (htmlContent, studentName) => {
    return new Promise((resolve, reject) => {
      // Create a temporary container
      const tempContainer = document.createElement('div');
      tempContainer.innerHTML = htmlContent;
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '-9999px';
      document.body.appendChild(tempContainer);
      
      // Wait for images to load
      setTimeout(async () => {
        try {
          const canvas = await html2canvas(tempContainer, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff'
          });
          
          const imgData = canvas.toDataURL('image/png');
          const pdf = new jsPDF('landscape', 'mm', 'a4');
          
          const imgWidth = 297; // A4 width in mm
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          
          pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
          
          // Clean up
          document.body.removeChild(tempContainer);
          
          resolve(pdf);
        } catch (error) {
          document.body.removeChild(tempContainer);
          reject(error);
        }
      }, 1000);
    });
  };

  const handleGenerate = async () => {
    if (!file || !subject || selectedTemplate === null || studentData.length === 0) {
      alert('Please fill all required fields and upload student data');
      return;
    }

    setIsGenerating(true);
    
    try {
      // Load the selected HTML template
      const templateHTML = await loadHTMLTemplate(selectedTemplate);
      
      // Generate certificates for each student
      const certificates = [];
      const zip = new JSZip();
      
      for (let i = 0; i < studentData.length; i++) {
        const student = studentData[i];
        
        // Replace placeholders in HTML
        const personalizedHTML = replaceTemplatePlaceholders(
          templateHTML,
          student,
          customMessage || subject, // Use custom message if provided, otherwise use subject
          faculty1Name,
          faculty1Designation,
          faculty2Name,
          faculty2Designation,
          signature1,
          signature2
        );
        
        // Generate PDF
        const pdf = await generatePDFFromHTML(personalizedHTML, student.name);
        
        // Add to certificates array
        const certificateData = {
          id: `CERT-${Date.now()}-${i + 1}`,
          studentName: student.name,
          studentEmail: student.email,
          studentRollNo: student.rollNo,
          subject: subject,
          templateId: selectedTemplate,
          templateName: certificateTemplates[selectedTemplate].name,
          faculty1Name: faculty1Name,
          faculty1Designation: faculty1Designation,
          faculty2Name: faculty2Name,
          faculty2Designation: faculty2Designation,
          signature1: signature1,
          signature2: signature2,
          generatedAt: new Date().toISOString(),
          certificateNumber: `CERT-${String(i + 1).padStart(3, '0')}`,
          pdfBlob: pdf.output('blob'),
          htmlContent: personalizedHTML
        };
        
        certificates.push(certificateData);
        
        // Add PDF to ZIP
        const fileName = `Certificate_${student.name.replace(/\s+/g, '_')}.pdf`;
        zip.file(fileName, certificateData.pdfBlob);
      }

      // Store the generated certificates in localStorage for Library page
      const projectData = {
        id: `PROJECT-${Date.now()}`,
        name: `${subject} - Certificate Project`,
        subject: subject,
        templateUsed: certificateTemplates[selectedTemplate].name,
        templateId: selectedTemplate,
        certificates: certificates,
        studentData: studentData,
        faculty1Name: faculty1Name,
        faculty1Designation: faculty1Designation,
        faculty2Name: faculty2Name,
        faculty2Designation: faculty2Designation,
        signature1: signature1,
        signature2: signature2,
        createdAt: new Date().toISOString(),
        totalCertificates: certificates.length,
        zipBlob: await zip.generateAsync({ type: 'blob' })
      };

      // Save to localStorage
      const existingProjects = JSON.parse(localStorage.getItem('certificateProjects') || '[]');
      existingProjects.push(projectData);
      localStorage.setItem('certificateProjects', JSON.stringify(existingProjects));

      setGeneratedCertificates(certificates);
      
      // Show success message
      alert(`Successfully generated ${certificates.length} certificates as PDFs! Redirecting to Library...`);
      
      // Navigate to Library page
      navigate('/library');
      
    } catch (error) {
      console.error('Error generating certificates:', error);
      alert('Error generating certificates. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getTemplateColors = (color) => {
    const colors = {
      blue: {
        primary: '#3B82F6',
        secondary: '#DBEAFE',
        light: '#EFF6FF',
        dark: '#1E40AF'
      },
      green: {
        primary: '#10B981',
        secondary: '#D1FAE5',
        light: '#ECFDF5',
        dark: '#047857'
      },
      purple: {
        primary: '#8B5CF6',
        secondary: '#E9D5FF',
        light: '#F3E8FF',
        dark: '#6B21A8'
      },
      red: {
        primary: '#EF4444',
        secondary: '#FECACA',
        light: '#FEF2F2',
        dark: '#B91C1C'
      },
      orange: {
        primary: '#F97316',
        secondary: '#FED7AA',
        light: '#FFF7ED',
        dark: '#C2410C'
      }
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="container">
      <div className="content">
        <div className="header">
          <h1 className="title">E-Certificate Generator</h1>
          <p className="subtitle">Generate professional certificates for your students with ease</p>
        </div>

        <div className="main-layout">
          {/* Left Panel - 60% */}
          <div className="left-panel">
            <div className="sections">
              {/* File Upload Section */}
              <div className="section csv-section">
                <div className="section-header">
                  <FileText size={24} color="#2563EB" />
                  <h3 className="section-title">Upload Student Data</h3>
                </div>
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden-input"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="upload-button"
                >
                  <Upload size={20} />
                  <span className="button-text">
                    {file ? file.name : 'Choose CSV/Excel File'}
                  </span>
                </button>
                <p className="file-hint">
                  Supported formats: CSV, Excel (.xlsx, .xls)<br/>
                  Required columns: Name (or Student Name), Email
                </p>
                {parseError && (
                  <div className="error-message">
                    <span style={{ color: '#EF4444' }}>Error: {parseError}</span>
                  </div>
                )}
                {studentData.length > 0 && (
                  <div className="success-message">
                    <Users size={16} />
                    <span>{studentData.length} students loaded successfully</span>
                  </div>
                )}
              </div>

              {/* Subject Section */}
              <div className="section subject-section">
                <h3 className="section-title">Certificate Subject</h3>
                <textarea
              value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Enter the subject or message for the certificate..."
                  className="textarea"
                  style={{ fontSize: `${calculateFontSize(subject)}px` }}
                />
                <p className="font-size-info">
                  Font size adjusts automatically: {calculateFontSize(subject)}px
                </p>
              </div>

              {/* Custom Message Section */}
              <div className="section custom-message-section">
                <h3 className="section-title">Custom Message (Optional)</h3>
                <textarea
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Enter a custom message that will appear on the certificate (replaces {{CUSTOM_MESSAGE}} placeholder)..."
                  className="textarea"
                  rows={3}
                />
                <p className="form-hint">
                  This message will replace the {'{{CUSTOM_MESSAGE}}'} placeholder in the certificate template. If left empty, the subject will be used.
                </p>
              </div>

              {/* Signature Upload Section */}
              <div className="signature-grid">
          {/* Faculty 1 */}
                <div className="section signature-section signature1">
                  <div className="section-header">
                    <Upload size={20} color="#7C3AED" />
                    <h3 className="section-title-small">Faculty 1</h3>
                  </div>
                  <input
                    type="file"
                    accept=".png"
                    ref={signature1Ref}
                    onChange={(e) => handleSignatureUpload(e, 1)}
                    className="hidden-input"
                  />
                  <button
                    onClick={() => signature1Ref.current?.click()}
                    className="signature-button signature1-button"
                  >
                    <Upload size={16} />
                    Upload Signature
                  </button>
                  {signature1 && (
                    <img src={signature1} alt="Signature 1" className="signature-preview" />
                  )}
              <input
                type="text"
                    value={faculty1Name}
                    onChange={(e) => setFaculty1Name(e.target.value)}
                placeholder="Faculty Name"
                    className="input"
                  />
              <input
                type="text"
                value={faculty1Designation}
                    onChange={(e) => setFaculty1Designation(e.target.value)}
                    placeholder="Designation"
                    className="input"
                  />
          </div>

          {/* Faculty 2 */}
                <div className="section signature-section signature2">
                  <div className="section-header">
                    <Upload size={20} color="#EA580C" />
                    <h3 className="section-title-small">Faculty 2</h3>
                  </div>
                  <input
                    type="file"
                    accept=".png"
                    ref={signature2Ref}
                    onChange={(e) => handleSignatureUpload(e, 2)}
                    className="hidden-input"
                  />
                  <button
                    onClick={() => signature2Ref.current?.click()}
                    className="signature-button signature2-button"
                  >
                    <Upload size={16} />
                    Upload Signature
                  </button>
                  {signature2 && (
                    <img src={signature2} alt="Signature 2" className="signature-preview" />
                  )}
              <input
                type="text"
                    value={faculty2Name}
                    onChange={(e) => setFaculty2Name(e.target.value)}
                placeholder="Faculty Name"
                    className="input"
                  />
              <input
                type="text"
                value={faculty2Designation}
                    onChange={(e) => setFaculty2Designation(e.target.value)}
                    placeholder="Designation"
                    className="input"
                  />
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={!file || !subject || selectedTemplate === null || isGenerating || studentData.length === 0}
                className={`generate-button ${(!file || !subject || selectedTemplate === null || isGenerating || studentData.length === 0) ? 'disabled' : ''}`}
              >
                {isGenerating ? (
                  <>
                    <div className="spinner"></div>
                    <span className="button-text">Generating...</span>
                  </>
                ) : (
                  <>
                    <Download size={24} />
                    <span className="button-text">Generate Certificates</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Panel - 40% */}
          <div className="right-panel">
            <div className="templates-header">
              <div className="section-header">
                <Image size={24} color="#4F46E5" />
                <h3 className="section-title-large">Certificate Templates</h3>
              </div>
              <div className="template-count">
                {certificateTemplates.length} Professional Templates Available
              </div>
            </div>
            
            <div className="templates-container">
              <div className="templates-grid">
                {certificateTemplates.map((template) => {
                  const colors = getTemplateColors(template.color);
                  const isSelected = selectedTemplate === template.id;
                  
                  return (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`template-card ${isSelected ? 'selected' : ''}`}
                      data-color={template.color}
                    >
                      {/* Certificate Preview */}
                      <div 
                        className="certificate-preview"
                        style={{ background: `linear-gradient(135deg, ${colors.light}, ${colors.secondary})` }}
                      >
                        <div 
                          className="ornamental-border"
                          style={{ borderColor: colors.primary }}
                        >
                          {/* Template Preview Content */}
                          <div className="template-preview-content">
                            <div className="preview-header">
                              <div 
                                className="preview-logo"
                                style={{ backgroundColor: colors.primary }}
                              ></div>
                              <div 
                                className="preview-title"
                                style={{ color: colors.primary }}
                              >
                                CERTIFICATE
                              </div>
                            </div>
                            
                            <div className="preview-body">
                              <div 
                                className="preview-text"
                                style={{ color: colors.dark }}
                              >
                                This is to certify that
                              </div>
                              <div 
                                className="preview-student-name"
                                style={{ borderColor: colors.primary }}
                              >
                                Student Name
                              </div>
                              <div 
                                className="preview-message"
                                style={{ color: colors.dark }}
                              >
                                {template.description}
                              </div>
                            </div>
                            
                            <div className="preview-signatures">
                              <div className="preview-signature">
                                <div 
                                  className="preview-signature-line"
                                  style={{ borderColor: colors.primary }}
                                ></div>
                                <div 
                                  className="preview-signature-text"
                                  style={{ color: colors.dark }}
                                >
                                  Faculty 1
                                </div>
                              </div>
                              <div className="preview-signature">
                                <div 
                                  className="preview-signature-line"
                                  style={{ borderColor: colors.primary }}
                                ></div>
                                <div 
                                  className="preview-signature-text"
                                  style={{ color: colors.dark }}
                                >
                                  Faculty 2
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Template Info */}
                      <div 
                        className="template-info"
                        style={{ 
                          backgroundColor: isSelected ? colors.primary : '#F8FAFC',
                          color: isSelected ? '#FFFFFF' : colors.dark
                        }}
                      >
                        <div className="template-title">
                          {template.name}
                        </div>
                        <div 
                          className="template-category"
                          style={{ 
                            color: isSelected ? 'rgba(255,255,255,0.9)' : colors.primary 
                          }}
                        >
                          {template.type} Certificate
                        </div>
                        <div 
                          className="template-description"
                          style={{ 
                            color: isSelected ? 'rgba(255,255,255,0.8)' : '#64748B',
                            fontSize: '12px',
                            marginTop: '4px'
                          }}
                        >
                          {template.description}
                        </div>
                      </div>

                      {/* Selection Indicator */}
                      {isSelected && (
                        <div 
                          className="selected-badge"
                          style={{ backgroundColor: colors.primary }}
                        >
                          <span className="selected-icon">✓</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateGenerator;