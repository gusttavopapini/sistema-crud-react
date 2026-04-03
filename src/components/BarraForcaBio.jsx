import React from 'react';

export const BarraForcaBio = ({ texto = '' }) => {
  const tamanho = texto.length;
  
  // Cálculo de níveis: fraco (menos de 100), médio (100 - 300), ótimo (300 - 500)
  // Recomenda-se algo em torno de 300 a 400 caracteres para uma bio de currículo assertiva
  let nivel = 'Fraco';
  let cor = '#dc3545'; // vermelho
  let percentual = 33;
  
  if (tamanho >= 100 && tamanho < 300) {
    nivel = 'Médio';
    cor = '#ffc107'; // amarelo
    percentual = 66;
  } else if (tamanho >= 300 && tamanho <= 500) {
    nivel = 'Ótimo';
    cor = '#28a745'; // verde
    percentual = 100;
  } else if (tamanho > 500) {
    nivel = 'Muito Longo';
    cor = '#fd7e14'; // laranja
    percentual = 100;
  }

  if (tamanho === 0) {
    percentual = 0;
    nivel = 'Vazio';
    cor = '#e9ecef';
  }

  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#555', marginBottom: '5px' }}>
        <span>Força da Bio: <strong>{nivel}</strong></span>
        <span>{tamanho} / 500 caracteres</span>
      </div>
      <div style={{ width: '100%', backgroundColor: '#e9ecef', borderRadius: '4px', height: '8px' }}>
        <div style={{ width: `${percentual}%`, backgroundColor: cor, height: '100%', borderRadius: '4px', transition: 'all 0.3s ease' }}></div>
      </div>
      <p style={{ fontSize: '11px', color: '#777', marginTop: '5px' }}>
        <em>* O ideal para recrutadores é manter entre 300 e 500 caracteres (3 a 4 linhas).</em>
      </p>
    </div>
  );
};
