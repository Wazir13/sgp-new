import React from 'react';

const Template = () => {
  const certificateTemplates = [
    {
      id: 1,
      name: 'Professional Template',
      file: '/certificates/c1.html',
      description: 'Modern design with wave patterns'
    },
    {
      id: 2,
      name: 'Classic Template',
      file: '/certificates/c2.html',
      description: 'Traditional certificate layout'
    },
    {
      id: 3,
      name: 'Elegant Template',
      file: '/certificates/c3.html',
      description: 'Elegant design with borders'
    },
    {
      id: 4,
      name: 'Modern Template',
      file: '/certificates/c4.html',
      description: 'Contemporary minimalist style'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Certificate Templates</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose from our collection of professional certificate templates. 
            Each template is designed to create stunning, professional certificates for your students.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {certificateTemplates.map((template) => (
            <div 
              key={template.id} 
              className="bg-white rounded-xl overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300"
            >
              <div className="relative">
                <iframe 
                  src={template.file}
                  className="w-full h-[300px] scale-75 origin-top border-0"
                  style={{ 
                    transform: 'scale(0.75)',
                    transformOrigin: 'top left',
                    width: '133.33%',
                    height: '400px'
                  }}
                  title={`Preview of ${template.name}`}
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{template.name}</h3>
                <p className="text-sm text-gray-600">{template.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">Ready to create certificates?</p>
          <a 
            href="/certificate" 
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
          >
            Start Creating Certificates
          </a>
        </div>
      </div>
    </div>
  );
};

export default Template;
