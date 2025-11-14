import React, { useState, useRef } from 'react';
import { Upload, FileText, Users, Download, Image } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import './Certificate.css';
// Import certificate template images
import c1 from '../certificates/c1.png';
import c2 from '../certificates/c2.png';
import c3 from '../certificates/c3.png';
import c4 from '../certificates/c4.png';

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
  const [selectedTemplate, setSelectedTemplate] = useState(() => {
    // Check if a template was selected from Template.jsx
    const savedTemplate = localStorage.getItem('selectedTemplate');
    if (savedTemplate) {
      try {
        const template = JSON.parse(savedTemplate);
        return template.id;
      } catch (error) {
        console.error('Error parsing saved template:', error);
      }
    }
    return 0;
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [parseError, setParseError] = useState('');
  const [generatedCertificates, setGeneratedCertificates] = useState([]);

  const fileInputRef = useRef(null);
  const signature1Ref = useRef(null);
  const signature2Ref = useRef(null);

  // Helper function to generate PDF from HTML
  const generatePDFFromHTML = async (htmlContent, studentName) => {
    try {
      const { default: html2canvas } = await import('html2canvas');
      const { default: jsPDF } = await import('jspdf');
      
      const tempContainer = document.createElement('div');
      tempContainer.innerHTML = htmlContent;
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '-9999px';
      tempContainer.style.width = '1056px';
      tempContainer.style.height = '816px';
      document.body.appendChild(tempContainer);
      
      return new Promise((resolve, reject) => {
        setTimeout(async () => {
          try {
            const canvas = await html2canvas(tempContainer, {
              scale: 2,
              useCORS: true,
              allowTaint: true,
              backgroundColor: '#ffffff',
              width: 1056,
              height: 816
            });
            
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('landscape', 'mm', 'a4');
            
            const imgWidth = 297;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            
            const pdfBlob = pdf.output('blob');
            document.body.removeChild(tempContainer);
            
            resolve(pdfBlob);
          } catch (error) {
            if (document.body.contains(tempContainer)) {
              document.body.removeChild(tempContainer);
            }
            reject(error);
          }
        }, 500);
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  };

  // Helper function to load and populate certificate template HTML
  const loadTemplateHTML = async (templateId) => {
    const templateFiles = {
      1: '/certificates/c1.html',
      2: '/certificates/c2.html',
      3: '/certificates/c3.html',
      4: '/certificates/c4.html'
    };
    
    const filePath = templateFiles[templateId];
    if (!filePath) return null;
    
    try {
      const response = await fetch(filePath);
      const htmlText = await response.text();
      return htmlText;
    } catch (error) {
      console.error('Error loading template:', error);
      return null;
    }
  };

  // Helper function to replace template placeholders with actual data
  const populateTemplate = (htmlContent, student) => {
    let html = htmlContent;
    
    // Replace all placeholder patterns
    const replacements = {
      '{{STUDENT_NAME}}': student.name,
      '{{student_name}}': student.name,
      '{{CUSTOM_MESSAGE}}': subject,
      '{{subject_message}}': subject,
      '{{FACULTY_1_NAME}}': faculty1Name || 'Faculty Name',
      '{{faculty1_name}}': faculty1Name || 'Faculty Name',
      '{{FACULTY_1_DESIGNATION}}': faculty1Designation || 'Designation',
      '{{faculty1_designation}}': faculty1Designation || 'Designation',
      '{{FACULTY_2_NAME}}': faculty2Name || 'Faculty Name',
      '{{faculty2_name}}': faculty2Name || 'Faculty Name',
      '{{FACULTY_2_DESIGNATION}}': faculty2Designation || 'Designation',
      '{{faculty2_designation}}': faculty2Designation || 'Designation'
    };
    
    Object.entries(replacements).forEach(([placeholder, value]) => {
      html = html.replace(new RegExp(placeholder, 'g'), value);
    });
    
    // Replace signature image sources if they exist
    if (signature1) {
      // Replace signature1 image - handle both with id and without
      html = html.replace(/<img([^>]*id="signature1"[^>]*)>/gi, (match) => {
        let result = match;
        // Replace or add src attribute
        if (result.includes('src=')) {
          result = result.replace(/src="[^"]*"/g, `src="${signature1}"`);
        } else {
          result = result.replace(/(<img[^>]*)/, `$1 src="${signature1}"`);
        }
        // Show the image
        if (result.includes('style=')) {
          result = result.replace(/style="[^"]*"/g, 'style="display:block;"');
        } else {
          result = result.replace(/(<img[^>]*)/, `$1 style="display:block;"`);
        }
        return result;
      });
      // Also handle cases without id attribute
      html = html.replace(/src="[^"]*signature[^"]*1[^"]*"/gi, `src="${signature1}"`);
    }
    if (signature2) {
      // Replace signature2 image - handle both with id and without
      html = html.replace(/<img([^>]*id="signature2"[^>]*)>/gi, (match) => {
        let result = match;
        // Replace or add src attribute
        if (result.includes('src=')) {
          result = result.replace(/src="[^"]*"/g, `src="${signature2}"`);
        } else {
          result = result.replace(/(<img[^>]*)/, `$1 src="${signature2}"`);
        }
        // Show the image
        if (result.includes('style=')) {
          result = result.replace(/style="[^"]*"/g, 'style="display:block;"');
        } else {
          result = result.replace(/(<img[^>]*)/, `$1 style="display:block;"`);
        }
        return result;
      });
      // Also handle cases without id attribute
      html = html.replace(/src="[^"]*signature[^"]*2[^"]*"/gi, `src="${signature2}"`);
    }
    
    // Fix logo paths - use public logo
    html = html.replace(/src="[^"]*logo[^"]*"/gi, `src="${window.location.origin}/logo.png"`);
    
    return html;
  };

  // Helper function to generate certificate HTML
  const generateCertificateHTML = async (student, templateId) => {
    // Try to load actual template file
    let htmlContent = await loadTemplateHTML(templateId);
    
    // If template file not found, use inline template 1 as fallback
    if (!htmlContent) {
      htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Certificate</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            body {
                font-family: 'Times New Roman', serif;
                background: white;
            }
            .certificate-container {
                width: 1056px;
                height: 816px;
                background: white;
                position: relative;
                overflow: hidden;
            }
            .wave-top {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 150px;
                background: linear-gradient(135deg, #1e303b 0%, #3d7fa6 100%);
                clip-path: polygon(0 0, 100% 0, 100% 70%, 0 100%);
                z-index: 1;
            }
            .wave-bottom {
                position: absolute;
                bottom: 0;
                left: 0;
                right: 0;
                height: 150px;
                background: linear-gradient(135deg, #2c5f7f 0%, #3d7fa6 100%);
                clip-path: polygon(0 30%, 100% 0, 100% 100%, 0 100%);
                z-index: 1;
            }
            .wave-accent-top {
                position: absolute;
                top: 50px;
                left: 0;
                right: 0;
                height: 80px;
                background: linear-gradient(90deg, #f4d19b 0%, #e6c58a 100%);
                clip-path: polygon(0 30%, 100% 0, 100% 70%, 0 100%);
                z-index: 2;
            }
            .wave-accent-bottom {
                position: absolute;
                bottom: 50px;
                left: 0;
                right: 0;
                height: 80px;
                background: linear-gradient(90deg, #e6c58a 0%, #f4d19b 100%);
                clip-path: polygon(0 0, 100% 30%, 100% 100%, 0 70%);
                z-index: 2;
            }
            .corner-decoration {
                position: absolute;
                width: 100px;
                height: 100px;
                z-index: 3;
            }
            .corner-top-right {
                top: 50px;
                right: 50px;
                border-top: 3px solid #d4af37;
                border-right: 3px solid #d4af37;
            }
            .corner-bottom-left {
                bottom: 50px;
                left: 50px;
                border-bottom: 3px solid #d4af37;
                border-left: 3px solid #d4af37;
            }
            .medal {
                position: absolute;
                top: 120px;
                left: 80px;
                width: 100px;
                height: 140px;
                z-index: 5;
            }
            .medal-circle {
                width: 100px;
                height: 100px;
                background: radial-gradient(circle, #f4d03f 0%, #c9a227 100%);
                border-radius: 50%;
                border: 4px solid #b8941f;
                position: relative;
                box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
            }
            .medal-circle::before {
                content: '';
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 60px;
                height: 60px;
                background: conic-gradient(from 45deg, #f4d03f, #e6c029, #f4d03f);
                border-radius: 50%;
            }
            .medal-ribbon {
                width: 40px;
                height: 60px;
                background: linear-gradient(135deg, #d4af37 0%, #b8941f 100%);
                position: absolute;
                bottom: -35px;
                left: 50%;
                transform: translateX(-50%);
                clip-path: polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%);
            }
            .content {
                position: relative;
                z-index: 4;
                padding: 180px 100px 100px 220px;
            }
            .certificate-title {
                text-align: center;
                margin-bottom: 20px;
            }
            .title-main {
                font-size: 72px;
                font-weight: bold;
                color: #2c5f7f;
                letter-spacing: 8px;
                margin-bottom: 5px;
            }
            .title-sub {
                font-size: 28px;
                color: #2c5f7f;
                letter-spacing: 4px;
                text-transform: uppercase;
            }
            .presented-text {
                text-align: center;
                font-size: 20px;
                color: #333;
                margin-bottom: 15px;
            }
            .student-name-section {
                text-align: center;
                margin-bottom: 30px;
                min-height: 80px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .student-name {
                font-size: 48px;
                font-weight: bold;
                color: #2c5f7f;
                font-family: 'Brush Script MT', cursive;
                padding: 10px 40px;
                border-bottom: 3px solid #2c5f7f;
                display: inline-block;
                line-height: 1.2;
            }
            .message-section {
                text-align: center;
                margin: 30px auto;
                max-width: 750px;
                min-height: 100px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .custom-message {
                font-size: 20px;
                line-height: 1.6;
                color: #333;
                font-style: italic;
            }
            .signatures-section {
                display: flex;
                justify-content: space-between;
                margin-top: 60px;
                padding: 0 50px;
            }
            .signature-block {
                text-align: center;
                width: 280px;
            }
            .signature-image {
                height: 60px;
                margin-bottom: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .signature-image img {
                max-width: 200px;
                max-height: 60px;
                object-fit: contain;
            }
            .signature-line {
                width: 100%;
                height: 2px;
                background: #333;
                margin-bottom: 8px;
            }
            .faculty-name {
                font-size: 18px;
                font-weight: bold;
                color: #2c5f7f;
                margin-bottom: 5px;
            }
            .faculty-designation {
                font-size: 16px;
                color: #666;
                font-style: italic;
            }
        </style>
    </head>
    <body>
        <div class="certificate-container">
            <div class="wave-top"></div>
            <div class="wave-bottom"></div>
            <div class="wave-accent-top"></div>
            <div class="wave-accent-bottom"></div>
            <div class="corner-decoration corner-top-right"></div>
            <div class="corner-decoration corner-bottom-left"></div>
            <div class="medal">
                <div class="medal-circle"></div>
                <div class="medal-ribbon"></div>
            </div>
            <div class="content">
                <div class="certificate-title">
                    <div class="title-main">CERTIFICATE</div>
                    <div class="title-sub">OF PARTICIPATION</div>
                </div>
                <div class="presented-text">
                    This certificate is proudly presented to
                </div>
                <div class="student-name-section">
                    <div class="student-name">{{STUDENT_NAME}}</div>
                </div>
                <div class="message-section">
                    <div class="custom-message">{{CUSTOM_MESSAGE}}</div>
                </div>
                <div class="signatures-section">
                    <div class="signature-block">
                        <div class="signature-image">
                            <img src="" alt="Signature 1" id="sig1">
                        </div>
                        <div class="signature-line"></div>
                        <div class="faculty-name">{{FACULTY_1_NAME}}</div>
                        <div class="faculty-designation">{{FACULTY_1_DESIGNATION}}</div>
                    </div>
                    <div class="signature-block">
                        <div class="signature-image">
                            <img src="" alt="Signature 2" id="sig2">
                        </div>
                        <div class="signature-line"></div>
                        <div class="faculty-name">{{FACULTY_2_NAME}}</div>
                        <div class="faculty-designation">{{FACULTY_2_DESIGNATION}}</div>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>`;
    }
    
    // Populate the template with actual data
    return populateTemplate(htmlContent, student);
  };

  // Real certificate templates (thumbnails + file path)
  const certificateTemplates = [
    { id: 1, name: 'Template 1', thumb: c1, file: '/certificates/c1.html' },
    { id: 2, name: 'Template 2', thumb: c2, file: '/certificates/c2.html' },
    { id: 3, name: 'Template 3', thumb: c3, file: '/certificates/c3.html' },
    { id: 4, name: 'Template 4', thumb: c4, file: '/certificates/c4.html' },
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

  const handleGenerate = async () => {
    if (!file || !subject || selectedTemplate === null || studentData.length === 0) {
      alert('Please fill all required fields and upload student data');
      return;
    }

    setIsGenerating(true);
    
    try {
      // Generate certificates for each student with PDFs
      const certificatesWithPDF = [];
      
      for (let index = 0; index < studentData.length; index++) {
        const student = studentData[index];
        
        // Generate HTML for this certificate (now async to load template files)
        const htmlContent = await generateCertificateHTML(student, selectedTemplate);
        
        // Generate PDF from HTML
        const pdfBlob = await generatePDFFromHTML(htmlContent, student.name);
        
        certificatesWithPDF.push({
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
          certificateNumber: `CERT-${String(index + 1).padStart(3, '0')}`,
          pdfBlob: pdfBlob,
          htmlContent: htmlContent
        });
      }

      // Create ZIP file with all certificates
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      
      certificatesWithPDF.forEach((cert) => {
        const fileName = `Certificate_${cert.studentName.replace(/\s+/g, '_')}.pdf`;
        zip.file(fileName, cert.pdfBlob);
      });
      
      const zipBlob = await zip.generateAsync({ type: 'blob' });

      // Store the generated certificates in localStorage for Library page
      // NOTE: Don't store pdfBlob or htmlContent - they're too large and will exceed quota
      // Instead, store metadata only - PDFs will be regenerated on demand in Library
      const projectData = {
        id: `PROJECT-${Date.now()}`,
        name: `${subject} - Certificate Project`,
        subject: subject,
        templateUsed: `Template ${selectedTemplate}`,
        certificates: certificatesWithPDF.map(cert => ({
          id: cert.id,
          studentName: cert.studentName,
          studentEmail: cert.studentEmail,
          studentRollNo: cert.studentRollNo,
          subject: cert.subject,
          templateId: cert.templateId,
          faculty1Name: cert.faculty1Name,
          faculty1Designation: cert.faculty1Designation,
          faculty2Name: cert.faculty2Name,
          faculty2Designation: cert.faculty2Designation,
          signature1: cert.signature1,
          signature2: cert.signature2,
          generatedAt: cert.generatedAt,
          certificateNumber: cert.certificateNumber
          // pdfBlob and htmlContent are NOT stored to save space
        })),
        studentData: studentData,
        faculty1Name: faculty1Name,
        faculty1Designation: faculty1Designation,
        faculty2Name: faculty2Name,
        faculty2Designation: faculty2Designation,
        signature1: signature1,
        signature2: signature2,
        createdAt: new Date().toISOString(),
        totalCertificates: certificatesWithPDF.length,
        zipBlob: null // Don't store blob directly - it will be regenerated on download
      };

      // Save to localStorage
      const existingProjects = JSON.parse(localStorage.getItem('certificateProjects') || '[]');
      existingProjects.push(projectData);
      localStorage.setItem('certificateProjects', JSON.stringify(existingProjects));

      setGeneratedCertificates(certificatesWithPDF);
      
      // Show success message
      alert(`Successfully generated ${certificatesWithPDF.length} certificates! Redirecting to Library...`);
      
      // Navigate to Library page
      navigate('/library');
      
    } catch (error) {
      console.error('Error generating certificates:', error);
      alert('Error generating certificates. Please try again. ' + error.message);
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
          {/* Left Panel - Certificate Details */}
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
                  const isSelected = selectedTemplate === template.id;
                  return (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`template-card ${isSelected ? 'selected' : ''}`}
                    >
                      <img src={template.thumb} alt={template.name} className="template-img" />
                      <div className="template-info">
                        <div className="template-title"><h6>{template.name}</h6></div>
                        <button
                          className="select-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTemplate(template.id);
                          }}
                        >
                          {isSelected ? 'Selected' : 'Use This Template'}
                        </button>
                </div>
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