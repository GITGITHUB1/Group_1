import React, { useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { context } from '../App';

const BACKEND_URL = "http://127.0.0.1:5000";

const Logout = () => {
  const { state, dispatch } = useContext(context);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${BACKEND_URL}/logout`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        "Content-Type": "application/json"
      },
      credentials: "include"
    }).then((res) => {
      if (res) {
        dispatch({ type: 'USER', payload: 'true' })
        navigate('/');
        const alertBox = document.getElementById('alertBox');
        if (alertBox) {
          alertBox.innerHTML = `<div class="alert alert-success alert-dismissible fade show" role="alert">
            <strong>Successfully!</strong> Logged Out
            <button type="button" class="close" data-dismiss="alert" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>`;
          setTimeout(() => {
            alertBox.innerHTML = '';
          }, 3000)
        }
      }
    })
  // eslint-disable-next-line
  }, []);

  return (
    <></>
  )
}

export default Logout