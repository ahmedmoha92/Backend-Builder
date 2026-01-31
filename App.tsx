import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import FunctionList from './components/FunctionList';
import CreateFunction from './components/CreateFunction';
import TestFunction from './components/TestFunction';
import CrudGenerator from './components/CrudGenerator';
import Settings from './components/Settings';

import Security from './components/Security';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<FunctionList />} />
          <Route path="/create" element={<CreateFunction />} />
          <Route path="/test/:id" element={<TestFunction />} />
          <Route path="/crud" element={<CrudGenerator />} />
          <Route path="/security" element={<Security />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
