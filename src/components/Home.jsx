import React from 'react';
import { useNavigate } from 'react-router-dom';
import Simulator from '../Simulator';

const Home = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/login');
  };

  const logoutButtonStyle = {
    position: 'absolute',
    top: '20px',
    right: '35px',
    zIndex: 10,
  };

  return (
    <div>
      <div style={logoutButtonStyle}>
        <button onClick={handleLogout} className="btn-sell">
          Logout
        </button>
      </div>
      <Simulator />
    </div>
  );
};

export default Home;
