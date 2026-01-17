import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
    return (
        <Router>
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-900">
                <div className="text-center space-y-4 animate-fade-in-up">
                    <h1 className="text-5xl font-extrabold text-primary-700 tracking-tight">The Heal Kart</h1>
                    <p className="text-xl text-gray-600">Your Premium Health Partner</p>
                    <div className="mt-6 flex justify-center space-x-4">
                        <button className="px-6 py-3 bg-primary-600 text-white rounded-full font-semibold shadow-lg hover:bg-primary-700 transition duration-300">
                            Browse Medicines
                        </button>
                        <button className="px-6 py-3 bg-white text-primary-600 border border-primary-600 rounded-full font-semibold shadow-sm hover:bg-gray-50 transition duration-300">
                            Sign In
                        </button>
                    </div>
                </div>
            </div>
        </Router>
    );
}

export default App;
