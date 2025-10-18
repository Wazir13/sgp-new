import React, { useState, useEffect } from 'react';
import './Library.css';
import { Mail, Download, Eye, Users, Calendar, FileText } from 'lucide-react';

const Library = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [customMessage, setCustomMessage] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState({});

  useEffect(() => {
    // Load projects from localStorage
    const savedProjects = JSON.parse(localStorage.getItem('certificateProjects') || '[]');
    setProjects(savedProjects);
  }, []);

  const handleSendEmail = async () => {
    if (!selectedProject) return;

    setIsSending(true);
    setEmailStatus({});

    try {
      // Simulate email sending for each student
      const emailPromises = selectedProject.certificates.map(async (certificate, index) => {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
        
        // Simulate success/failure (90% success rate)
        const success = Math.random() > 0.1;
        
        return {
          certificateId: certificate.id,
          studentEmail: certificate.studentEmail,
          studentName: certificate.studentName,
          success: success,
          message: success ? 'Email sent successfully' : 'Failed to send email'
        };
      });

      const results = await Promise.all(emailPromises);
      
      // Update email status
      const statusMap = {};
      results.forEach(result => {
        statusMap[result.certificateId] = result;
      });
      setEmailStatus(statusMap);

      // Show summary
      const successCount = results.filter(r => r.success).length;
      const failCount = results.length - successCount;
      
      alert(`Email sending completed!\n✅ Successfully sent: ${successCount}\n❌ Failed: ${failCount}`);
      
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error sending emails:', error);
      alert('Error sending emails. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const downloadCertificate = (certificate) => {
    // Create a simple certificate HTML content
    const certificateHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Certificate - ${certificate.studentName}</title>
        <style>
          body { 
            font-family: 'Times New Roman', serif; 
            margin: 0; 
            padding: 40px; 
            background: linear-gradient(135deg, #f8fafc, #e2e8f0);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .certificate {
            background: white;
            border: 8px solid #3B82F6;
            border-radius: 20px;
            padding: 60px;
            max-width: 800px;
            text-align: center;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            position: relative;
          }
          .certificate::before {
            content: '';
            position: absolute;
            top: 20px;
            left: 20px;
            right: 20px;
            bottom: 20px;
            border: 2px solid #E5E7EB;
            border-radius: 12px;
            pointer-events: none;
          }
          .header {
            margin-bottom: 40px;
          }
          .title {
            font-size: 48px;
            font-weight: bold;
            color: #1E40AF;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
          }
          .subtitle {
            font-size: 24px;
            color: #374151;
            margin-bottom: 20px;
          }
          .presented-to {
            font-size: 20px;
            color: #4B5563;
            margin-bottom: 30px;
          }
          .student-name {
            font-size: 36px;
            font-weight: bold;
            color: #1E40AF;
            margin: 30px 0;
            padding: 20px;
            border-bottom: 3px solid #3B82F6;
            border-top: 3px solid #3B82F6;
            display: inline-block;
            min-width: 400px;
          }
          .subject {
            font-size: 22px;
            color: #374151;
            margin: 40px 0;
            line-height: 1.6;
            font-style: italic;
          }
          .certificate-number {
            font-size: 16px;
            color: #6B7280;
            margin-bottom: 40px;
          }
          .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 60px;
          }
          .signature {
            text-align: center;
            flex: 1;
          }
          .signature-line {
            border-bottom: 2px solid #374151;
            width: 200px;
            margin: 0 auto 10px;
            height: 40px;
          }
          .signature-name {
            font-weight: bold;
            color: #374151;
            margin-bottom: 5px;
          }
          .signature-title {
            font-size: 14px;
            color: #6B7280;
          }
          .date {
            margin-top: 40px;
            font-size: 18px;
            color: #374151;
          }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="header">
            <div class="title">CERTIFICATE</div>
            <div class="subtitle">of Achievement</div>
          </div>
          
          <div class="presented-to">This is to certify that</div>
          
          <div class="student-name">${certificate.studentName}</div>
          
          <div class="subject">${certificate.subject}</div>
          
          <div class="certificate-number">Certificate No: ${certificate.certificateNumber}</div>
          
          <div class="date">Date: ${new Date().toLocaleDateString()}</div>
          
          <div class="signatures">
            <div class="signature">
              <div class="signature-line"></div>
              <div class="signature-name">${certificate.faculty1Name}</div>
              <div class="signature-title">${certificate.faculty1Designation}</div>
            </div>
            <div class="signature">
              <div class="signature-line"></div>
              <div class="signature-name">${certificate.faculty2Name}</div>
              <div class="signature-title">${certificate.faculty2Designation}</div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    // Create and download the file
    const blob = new Blob([certificateHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Certificate_${certificate.studentName.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAllCertificates = () => {
    if (!selectedProject) return;
    
    selectedProject.certificates.forEach((certificate, index) => {
      setTimeout(() => {
        downloadCertificate(certificate);
      }, index * 500); // Stagger downloads
    });
  };

  return (
    <div className="library-container">
      <div className="library-header">
        <h1>Certificate Library</h1>
        <p>Manage and send your generated certificates</p>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <FileText size={64} color="#9CA3AF" />
          <h3>No Certificate Projects Found</h3>
          <p>Generate certificates first to see them here.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project.id} className="project-card">
              <div className="project-header">
                <h3 className="project-title">{project.name}</h3>
                <div className="project-badge">
                  <FileText size={16} />
                  <span>{project.totalCertificates} Certificates</span>
                </div>
              </div>
              
              <div className="project-details">
                <div className="detail-item">
                  <Users size={16} color="#6B7280" />
                  <span>{project.studentData.length} Students</span>
                </div>
                <div className="detail-item">
                  <Calendar size={16} color="#6B7280" />
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="detail-item">
                  <FileText size={16} color="#6B7280" />
                  <span>{project.templateUsed}</span>
                </div>
              </div>

              <div className="project-subject">
                <strong>Subject:</strong> {project.subject}
              </div>

              <div className="project-actions">
                <button
                  className="action-button primary"
                  onClick={() => {
                    setSelectedProject(project);
                    setIsModalOpen(true);
                  }}
                >
                  <Mail size={16} />
                  Send Emails
                </button>
                <button
                  className="action-button secondary"
                  onClick={() => {
                    setSelectedProject(project);
                    downloadAllCertificates();
                  }}
                >
                  <Download size={16} />
                  Download All
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Email Modal */}
      {isModalOpen && selectedProject && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Send Certificates via Email</h2>
              <button 
                className="close-button"
                onClick={() => setIsModalOpen(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-content">
              <div className="project-summary">
                <h4>{selectedProject.name}</h4>
                <p><strong>Students:</strong> {selectedProject.studentData.length}</p>
                <p><strong>Subject:</strong> {selectedProject.subject}</p>
              </div>

              <div className="email-preview">
                <h4>Email Preview</h4>
                <div className="email-template">
                  <p><strong>Subject:</strong> Your Certificate - {selectedProject.subject}</p>
                  <div className="email-body">
                    <p>Dear Student,</p>
                    <p>Congratulations! Your certificate for <strong>{selectedProject.subject}</strong> is ready.</p>
                    <p>Please find your certificate attached to this email.</p>
                    {customMessage && (
                      <div className="custom-message">
                        <p><strong>Additional Message:</strong></p>
                        <p>{customMessage}</p>
                      </div>
                    )}
                    <p>Best regards,<br/>Certificate Team</p>
                  </div>
                </div>
              </div>

              <div className="custom-message-section">
                <label htmlFor="customMessage">Custom Message (Optional):</label>
                <textarea
                  id="customMessage"
                  placeholder="Add a custom message to include in all emails..."
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="email-status">
                {Object.keys(emailStatus).length > 0 && (
                  <div className="status-list">
                    <h4>Email Status:</h4>
                    {selectedProject.certificates.map(certificate => {
                      const status = emailStatus[certificate.id];
                      return (
                        <div key={certificate.id} className={`status-item ${status?.success ? 'success' : 'error'}`}>
                          <span>{certificate.studentName} ({certificate.studentEmail})</span>
                          <span>{status?.message}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button
                  className="send-button"
                  onClick={handleSendEmail}
                  disabled={isSending}
                >
                  {isSending ? (
                    <>
                      <div className="spinner"></div>
                      Sending Emails...
                    </>
                  ) : (
                    <>
                      <Mail size={16} />
                      Send to All Students
                    </>
                  )}
                </button>
                <button
                  className="cancel-button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSending}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Library;