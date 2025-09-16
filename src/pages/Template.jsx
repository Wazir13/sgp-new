import React, { useState } from 'react';
import './Template.css';

const Template = () => {
  const [certificates] = useState(Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    title: `Template ${i + 1}`,
    imageUrl: `https://via.placeholder.com/300x200?text=Template+${i + 1}`,
  })));

  return (
    <div className="template-page">
      <div className="template-header">
        <h1 className="template-title">All Certificate Templates</h1>
        <button className="filter-btn">🔍 Filter</button>
      </div>

      <div className="template-grid">
        {certificates.map((template) => (
          <div key={template.id} className="template-card">
            <img src={template.imageUrl} alt={template.title} className="template-img" />
            <h3 className="template-name">{template.title}</h3>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Template;
