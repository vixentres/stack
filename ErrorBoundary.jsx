import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      // Renderizado seguro: Solo texto, sin objetos complejos
      return (
        <div style={{ padding: '20px', color: '#ff4444', backgroundColor: '#220000' }}>
          <h2>Algo salió mal.</h2>
          <p>Detalle técnico: {this.state.error?.message || String(this.state.error)}</p>
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;