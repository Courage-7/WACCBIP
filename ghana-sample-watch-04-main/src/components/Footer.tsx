import React, { useEffect, useState } from 'react';

const Footer = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const funders = [
    {
      id: 1,
      name: "Gates Foundation",
      logo: "/lovable-uploads/ad595082-14a1-4aa6-b7d5-e452e00a0790.png",
      description: "Supporting global health and development initiatives"
    },
    {
      id: 2,
      name: "National Institute for Health and Care Research,UK",
      logo: "/lovable-uploads/50457370-d791-49e1-a70f-c2522c166c95.png",
      description: "Funding research to improve human and animal health"
    },
    {
      id: 3,
      name: "National Institutes of Health",
      logo: "/lovable-uploads/5293318a-01d3-4d29-8a64-289c3ed7fd3a.png",
      description: "Leading medical research agency in the United States"
    },
    {
      id: 4,
      name: "Wellcome Sanger Institute",
      logo: "/lovable-uploads/7a2ac091-4f3c-4eb8-95f4-5cdb953ebd88.png",
      description: "Directing and coordinating international health work"
    },
    {
      id: 5,
      name: "University of Ghana, WACCBIP",
      logo: "/lovable-uploads/3c616f43-43da-4f78-b1cc-ad2e0fd6e07f.png",
      description: "West African Centre for Cell Biology of Infectious Pathogens"
    }
  ];

  // Auto-advance carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % funders.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [funders.length]);

  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4">WACCBIP</h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              West African Centre for Cell Biology of Infectious Pathogens (WACCBIP) is a research center 
              focused on understanding the cell biology of infectious diseases affecting West Africa.
            </p>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <div className="text-gray-300 text-sm space-y-2">
              <p>University of Ghana, Legon</p>
              <p>Accra, Ghana</p>
              <p>Email: info@waccbip.org</p>
              <p>Phone: +233 (0) 302 500 397</p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="text-gray-300 text-sm space-y-2">
              <li><a href="https://www.waccbip.org/research/our-labs/genomics-and-bioinformatics-lab" className="hover:text-white transition-colors">Research</a></li>
              <li><a href="https://www.waccbip.org/research/publications" className="hover:text-white transition-colors">Publications</a></li>
              <li><a href="https://www.waccbip.org/deltas-ii" className="hover:text-white transition-colors">Training</a></li>
              <li><a href="https://www.waccbip.org/about/funding-sustainability" className="hover:text-white transition-colors">Collaboration</a></li>
            </ul>
          </div>
        </div>

        {/* Funders Carousel - Full Width */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <h3 className="text-lg font-semibold mb-6 text-center">Our Funders & Partners</h3>
          
          {/* Full-width carousel container */}
          <div className="w-full overflow-hidden">
            <div 
              className="flex transition-transform duration-1000 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {funders.map((funder) => (
                <div 
                  key={funder.id} 
                  className="w-full flex-shrink-0 flex items-center justify-center py-8 px-4"
                  style={{
                    background: `linear-gradient(135deg, #1f2937 0%, #374151 100%)`,
                    minHeight: '200px'
                  }}
                >
                  <div className="flex items-center space-x-8 max-w-4xl">
                    <div className="bg-white rounded-2xl p-6 shadow-2xl">
                       <img 
                         src={funder.logo} 
                         alt={funder.name}
                         className="w-32 h-32 object-contain"
                       />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-3xl font-bold text-white mb-3">
                        {funder.name}
                      </h4>
                      <p className="text-gray-300 text-lg leading-relaxed">
                        {funder.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Carousel indicators */}
          <div className="flex justify-center space-x-2 mt-6">
            {funders.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-white' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
          <p>&copy; 2025 WACCBIP. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
