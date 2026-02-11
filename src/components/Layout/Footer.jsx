// src/components/Layout/Footer.jsx
import React from "react";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-semibold">
            CR
          </span>
          <p className="text-[11px] sm:text-xs">© {year} CloudRetail · Cloud-native microservices demo UI</p>
        </div>
        <p className="mt-2 sm:mt-0 text-[11px] sm:text-xs text-gray-400">Built by Panchali Weerasekara · CB012063</p>
      </div>
    </footer>
  );
}

export default Footer;
