import React from 'react';
import './Template.css';

const Template = () => {
  const certificateTemplates = [
    { id: 1, name: 'Template 1', thumb: '/assets/templates/c1-thumb.png' },
    { id: 2, name: 'Template 2', thumb: '/assets/templates/c2-thumb.png' },
    { id: 3, name: 'Template 3', thumb: '/assets/templates/c3-thumb.png' },
    { id: 4, name: 'Template 4', thumb: '/assets/templates/c4-thumb.png' },
  ];

  return (
    <div className="template-page">
      <div className="template-header">
        <h1 className="template-title">Certificate Templates</h1>
      </div>

      <div className="template-grid">
        {certificateTemplates.map((template) => (
          <div key={template.id} className="template-card">
            <img src={template.thumb} alt={template.name} className="template-img" />
            <h3 className="template-name">{template.name}</h3>
          </div>
        ))}
      </div>

      <div className="template-footer" style={{ textAlign: 'center', marginTop: '24px' }}>
        <a href="/certificate" className="filter-btn">Start Creating Certificates</a>
      </div>
    </div>
  );
};

export default Template;
