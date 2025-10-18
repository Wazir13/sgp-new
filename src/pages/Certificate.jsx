import React, { useState, useRef } from 'react';
import { Upload, FileText, Users, Download, Image } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import './Certificate.css';

const CertificateGenerator = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [studentData, setStudentData] = useState([]);
  const [subject, setSubject] = useState('');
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

  // Sample certificate templates (20 templates for demo)
  const certificateTemplates = Array.from({ length: 20 }, (_, index) => ({
    id: index,
    name: `Certificate Template ${index + 1}`,
    type: index % 4 === 0 ? 'Achievement' : index % 4 === 1 ? 'Completion' : index % 4 === 2 ? 'Excellence' : 'Participation',
    color: index % 5 === 0 ? 'blue' : index % 5 === 1 ? 'green' : index % 5 === 2 ? 'purple' : index % 5 === 3 ? 'red' : 'orange'
  }));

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

  const handleGenerate = async () => {
    if (!file || !subject || selectedTemplate === null || studentData.length === 0) {
      alert('Please fill all required fields and upload student data');
      return;
    }

    setIsGenerating(true);
    
    try {
      // Generate certificates for each student
      const certificates = studentData.map((student, index) => ({
        id: `CERT-${Date.now()}-${index + 1}`,
        studentName: student.name,
        studentEmail: student.email,
        studentRollNo: student.rollNo,
        subject: subject,
        templateId: selectedTemplate,
        faculty1Name: faculty1Name,
        faculty1Designation: faculty1Designation,
        faculty2Name: faculty2Name,
        faculty2Designation: faculty2Designation,
        signature1: signature1,
        signature2: signature2,
        generatedAt: new Date().toISOString(),
        certificateNumber: `CERT-${String(index + 1).padStart(3, '0')}`
      }));

      // Store the generated certificates in localStorage for Library page
      const projectData = {
        id: `PROJECT-${Date.now()}`,
        name: `${subject} - Certificate Project`,
        subject: subject,
        templateUsed: `Template ${selectedTemplate + 1}`,
        certificates: certificates,
        studentData: studentData,
        faculty1Name: faculty1Name,
        faculty1Designation: faculty1Designation,
        faculty2Name: faculty2Name,
        faculty2Designation: faculty2Designation,
        signature1: signature1,
        signature2: signature2,
        createdAt: new Date().toISOString(),
        totalCertificates: certificates.length
      };

      // Save to localStorage
      const existingProjects = JSON.parse(localStorage.getItem('certificateProjects') || '[]');
      existingProjects.push(projectData);
      localStorage.setItem('certificateProjects', JSON.stringify(existingProjects));

      setGeneratedCertificates(certificates);
      
      // Show success message
      alert(`Successfully generated ${certificates.length} certificates! Redirecting to Library...`);
      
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
                          {/* Header with Institution Logo Area */}
                          <div className="certificate-header">
                            <div 
                              className="logo-placeholder"
                              style={{ backgroundColor: colors.primary }}
                            ></div>
                            <div 
                              className="institution-name"
                              style={{ color: colors.dark }}
                            >
                              Your Institution Name
                            </div>
                          </div>

                          {/* Certificate Title */}
                          <div className="certificate-title">
                            <div 
                              className="title-text"
                              style={{ color: colors.primary }}
                            >
                              CERTIFICATE
                            </div>
                            <div 
                              className="subtitle-text"
                              style={{ color: colors.dark }}
                            >
                              of {template.type}
                            </div>
      </div>

                          {/* Presented To Section */}
                          <div className="presented-section">
                            <div 
                              className="presented-text"
                              style={{ color: colors.dark }}
                            >
                              This is to certify that
                            </div>
                            <div 
                              className="student-name-line"
                              style={{ borderColor: colors.primary }}
                            ></div>
                            <div 
                              className="student-label"
                              style={{ color: colors.dark }}
                            >
                              Student Name
                            </div>
                          </div>

                          {/* Achievement Description */}
                          <div className="achievement-section">
                            <div 
                              className="achievement-lines"
                              style={{ backgroundColor: colors.primary }}
                            ></div>
                            <div 
                              className="achievement-lines secondary"
                              style={{ backgroundColor: colors.primary }}
                            ></div>
                            <div 
                              className="achievement-label"
                              style={{ color: colors.dark }}
                            >
                              Subject/Message Area
                            </div>
                          </div>

                          {/* Date and Signatures */}
                          <div className="bottom-section">
                            <div className="date-section">
                              <div 
                                className="date-line"
                                style={{ borderColor: colors.primary }}
                              ></div>
                              <div 
                                className="date-label"
                                style={{ color: colors.dark }}
                              >Date</div>
                            </div>

                            <div className="signatures-section">
                              <div className="signature-block">
                                <div 
                                  className="signature-line"
                                  style={{ borderColor: colors.primary }}
                                ></div>
                                <div 
                                  className="signature-label"
                                  style={{ color: colors.dark }}
                                >Faculty 1</div>
                              </div>
                              <div className="signature-block">
                                <div 
                                  className="signature-line"
                                  style={{ borderColor: colors.primary }}
                                ></div>
                                <div 
                                  className="signature-label"
                                  style={{ color: colors.dark }}
                                >Faculty 2</div>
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

                      {/* Premium Badge for some templates */}
                      {template.id % 3 === 0 && (
                        <div className="premium-badge">
                          <span className="premium-text">PREMIUM</span>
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