import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { curriculoService } from '../services/curriculoService';
import { Curriculo } from '../models/Curriculo';
import { BarraForcaBio } from '../components/BarraForcaBio';
import LoginModal from '../components/LoginModal';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { FaTrash, FaPlus, FaDownload, FaArrowLeft, FaUser } from 'react-icons/fa';

export default function ConstrutorCurriculo() {
  const { id } = useParams();
  const nav = useNavigate();
  // Avalia dinamicamente e reage a mudança de auth se rolar na tela
  const [authId, setAuthId] = useState(sessionStorage.getItem('auth_id'));
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const resumeRef = useRef(null);

  const [curriculo, setCurriculo] = useState(new Curriculo(authId || 'temp'));

  useEffect(() => {
    // Se não tiver id ou for "novo", tenta puxar o rascunho temporario caso exista e o user não tá logado
    if (id && id !== 'novo') {
      const dbCv = curriculoService.getCurriculoById(id);
      if (dbCv) setCurriculo(dbCv);
    } else if (!authId) {
      const rascunho = localStorage.getItem('cv_temporario');
      if (rascunho) {
         setCurriculo(JSON.parse(rascunho));
      }
    }
  }, [id, authId]);

  const saveToDb = (cv) => {
    if (!authId) {
      // Salva rascunho local temporário pra ele não perder os dados!
      localStorage.setItem('cv_temporario', JSON.stringify(cv));
      return;
    }
    
    // Se logou, ou já estava, salva no DB
    cv.userId = authId; // Garante que o usuário assina o cv
    if (id && id !== 'novo') {
      curriculoService.updateCurriculo(id, cv);
    } else {
      // Se não tinha ID oficial ainda, criamos na base.
      const novo = curriculoService.createCurriculo(cv);
      // Limpa rascunho depois que virou oficial
      localStorage.removeItem('cv_temporario');
      nav(`/usuario/curriculo/${novo.id}`);
    }
  };

  const updateField = (section, field, value) => {
    const updated = { ...curriculo };
    if (typeof updated[section] === 'object' && !Array.isArray(updated[section])) {
      updated[section][field] = value;
    } else {
      updated[section] = value;
    }
    setCurriculo(updated);
    saveToDb(updated);
  };

  const addArrayItem = (section, template) => {
    const updated = { ...curriculo, [section]: [...curriculo[section], template] };
    setCurriculo(updated);
    saveToDb(updated);
  };

  const updateArrayItem = (section, index, field, value) => {
    const updated = { ...curriculo };
    updated[section][index][field] = value;
    setCurriculo(updated);
    saveToDb(updated);
  };

  const removeArrayItem = (section, index) => {
    const updated = { ...curriculo };
    updated[section] = updated[section].filter((_, i) => i !== index);
    setCurriculo(updated);
    saveToDb(updated);
  };

  const addRedeSocialHelper = () => {
    const updated = { ...curriculo };
    updated.profile.redesSociais = [...(updated.profile.redesSociais || []), { nome: 'LinkedIn', url: '' }];
    setCurriculo(updated);
    saveToDb(updated);
  };
  const updateRedeSocial = (i, f, v) => {
    const updated = { ...curriculo };
    updated.profile.redesSociais[i][f] = v;
    setCurriculo(updated);
    saveToDb(updated);
  };
  const removeRedeSocial = (i) => {
    const updated = { ...curriculo };
    updated.profile.redesSociais.splice(i, 1);
    setCurriculo(updated);
    saveToDb(updated);
  };

  const addSimples = (section) => addArrayItem(section, '');
  const updateSkill = (section, index, val) => {
      const updated = { ...curriculo };
      updated[section][index] = val;
      setCurriculo(updated);
      saveToDb(updated);
  }

  const baixarPDF = async () => {
    if (!authId) {
       setIsLoginModalOpen(true);
       return;
    }

    const element = resumeRef.current;
    const canvas = await html2canvas(element, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`curriculo-${curriculo.profile.nome || 'padrao'}.pdf`);
  };

  const onLoginSuccess = (user) => {
    setIsLoginModalOpen(false);
    setAuthId(user.id);
    
    // Assim que fizer login na page, oficializa o rascunho
    const cv = { ...curriculo, userId: user.id };
    const oficial = curriculoService.createCurriculo(cv);
    localStorage.removeItem('cv_temporario');
    nav(`/usuario/curriculo/${oficial.id}`, { replace: true });
  };

  // ----- RENDER -----
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#f0f2f5' }}>
      
      {/* HEADER GLOBAL DO CONSTRUTOR */}
      <header style={{ backgroundColor: '#111', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
        <h1 style={{ margin: 0, color: 'white', fontSize: '22px', fontWeight: 'bold' }}>Gerador de Currículos</h1>
        <div>
          {authId ? (
             <button onClick={() => nav('/usuario/curriculos')} style={{...btnStyle('transparent'), color: 'white', border: '1px solid #444', height: '100%' }}>
               <FaUser /> Minha Conta
             </button>
          ) : (
             <button onClick={() => setIsLoginModalOpen(true)} style={{ padding: '8px 20px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize:'14px', fontWeight: 'bold' }}>
               Fazer Login / Cadastrar
             </button>
          )}
        </div>
      </header>

      {/* ÁREA PRINCIPAL SPLIT SCREEN */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* LADO ESQUERDO: EDITOR */}
        <div style={{ flex: '1', overflowY: 'auto', padding: '20px', borderRight: '1px solid #ccc', backgroundColor: '#fff' }}>
          
          {authId && (
            <button onClick={() => nav('/usuario/curriculos')} style={{ background: 'none', border: 'none', color: '#007BFF', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px' }}>
              <FaArrowLeft /> Voltar para Lista
            </button>
          )}
          
          <h2>Preencha os Dados</h2>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '20px' }}>
             Tudo o que você preencher será salvo na tela ao lado automaticamente.
          </p>
          
          {/* Seções (Reduzido para simplificar leitura código, base igual) */}
          <div style={secaoStyle}>
            <h3>Perfil Básico</h3>
            <Input label="Nome Completo" value={curriculo.profile.nome} onChange={(v) => updateField('profile', 'nome', v)} />
            <Input label="Idade / Ocupação atual" value={curriculo.profile.idade} onChange={(v) => updateField('profile', 'idade', v)} />
            
            <h4 style={{marginTop: '15px'}}>Redes Sociais & Links</h4>
            {(curriculo.profile.redesSociais || []).map((r, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <select value={r.nome} onChange={(e) => updateRedeSocial(i, 'nome', e.target.value)} style={inputStyle}>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="GitHub">GitHub</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Portfolio">Portfólio</option>
                  <option value="Outro">Outro</option>
                </select>
                <input style={{...inputStyle, flex: 2}} placeholder="https://..." value={r.url} onChange={(e) => updateRedeSocial(i, 'url', e.target.value)} />
                <button onClick={() => removeRedeSocial(i)} style={btnStyle('red')}><FaTrash /></button>
              </div>
            ))}
            <button onClick={addRedeSocialHelper} style={btnStyle('#007BFF')}><FaPlus /> Adicionar Link</button>
          </div>

          <div style={secaoStyle}>
            <h3>Sobre Mim (Bio)</h3>
            <textarea 
              style={{...inputStyle, height: '100px', resize: 'vertical'}} 
              value={curriculo.bio} 
              onChange={(e) => updateField('bio', null, e.target.value)} 
              placeholder="Resuma quem você é, suas ambições..." 
            />
            <BarraForcaBio texto={curriculo.bio || ''} />
          </div>

          <div style={secaoStyle}>
            <h3>Experiência Profissional</h3>
            {curriculo.professionalExperience.map((exp, i) => (
              <div key={i} style={cardArrayStyle}>
                <button onClick={() => removeArrayItem('professionalExperience', i)} style={{...btnStyle('red'), float: 'right'}}><FaTrash /></button>
                <Input label="Empresa" value={exp.empresa} onChange={(v) => updateArrayItem('professionalExperience', i, 'empresa', v)} />
                <Input label="Cargo" value={exp.cargo} onChange={(v) => updateArrayItem('professionalExperience', i, 'cargo', v)} />
                <div style={{display: 'flex', gap: '10px'}}>
                  <Input type="month" label="Início" value={exp.dataInicio} onChange={(v) => updateArrayItem('professionalExperience', i, 'dataInicio', v)} />
                  <Input type="month" label="Fim" value={exp.dataFim} onChange={(v) => updateArrayItem('professionalExperience', i, 'dataFim', v)} disabled={exp.atual} />
                  <label style={{display: 'flex', alignItems: 'center', fontSize:'12px', minWidth: '100px'}}><input type="checkbox" checked={exp.atual} onChange={(e) => updateArrayItem('professionalExperience', i, 'atual', e.target.checked)}/> Emprego Atual</label>
                </div>
                <label style={labelStyle}>O que você fez?</label>
                <textarea style={{...inputStyle, height: '60px'}} value={exp.descricao} onChange={(e) => updateArrayItem('professionalExperience', i, 'descricao', e.target.value)} />
              </div>
            ))}
            <button onClick={() => addArrayItem('professionalExperience', { empresa:'', cargo:'', dataInicio:'', dataFim:'', descricao:'', atual: false })} style={btnStyle('#007BFF')}><FaPlus /> Add Experiência</button>
          </div>

          <div style={secaoStyle}>
            <h3>Formação Acadêmica</h3>
            {curriculo.academicExperience.map((ac, i) => (
              <div key={i} style={cardArrayStyle}>
                <button onClick={() => removeArrayItem('academicExperience', i)} style={{...btnStyle('red'), float: 'right'}}><FaTrash /></button>
                <Input label="Instituição" value={ac.instituicao} onChange={(v) => updateArrayItem('academicExperience', i, 'instituicao', v)} />
                <Input label="Curso/Grau" value={ac.curso} onChange={(v) => updateArrayItem('academicExperience', i, 'curso', v)} />
                <div style={{display: 'flex', gap: '10px'}}>
                  <Input type="month" label="Início" value={ac.dataInicio} onChange={(v) => updateArrayItem('academicExperience', i, 'dataInicio', v)} />
                  <Input type="month" label="Fim" value={ac.dataFim} onChange={(v) => updateArrayItem('academicExperience', i, 'dataFim', v)} disabled={ac.atual} />
                  <label style={{display: 'flex', alignItems: 'center', fontSize:'12px', minWidth: '70px'}}><input type="checkbox" checked={ac.atual} onChange={(e) => updateArrayItem('academicExperience', i, 'atual', e.target.checked)}/> Atual</label>
                </div>
                <Input label="Link do Certificado (Opcional)" value={ac.linkCertificado} onChange={(v) => updateArrayItem('academicExperience', i, 'linkCertificado', v)} />
              </div>
            ))}
            <button onClick={() => addArrayItem('academicExperience', { instituicao:'', curso:'', dataInicio:'', dataFim:'', linkCertificado:'', atual: false })} style={btnStyle('#007BFF')}><FaPlus /> Add Formação</button>
          </div>

          <div style={secaoStyle}>
            <h3>Hard Skills (Competências Técnicas)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '10px' }}>
              {curriculo.hardSkills.map((sk, i) => (
                 <div key={i} style={{ display: 'flex', alignItems: 'center', background: '#e9ecef', padding: '5px 8px', borderRadius: '4px' }}>
                   <input style={{border: 'none', background: 'transparent', outline: 'none', width: '100px'}} value={sk} onChange={(e) => updateSkill('hardSkills', i, e.target.value)} placeholder="Ex: React.js" />
                   <FaTrash color="red" cursor="pointer" onClick={() => removeArrayItem('hardSkills', i)}/>
                 </div>
              ))}
            </div>
            <button onClick={() => addSimples('hardSkills')} style={btnStyle('#28a745')}><FaPlus /> Add Hard Skill</button>

            <h3 style={{marginTop: '20px'}}>Soft Skills (Competências Comportamentais)</h3>
             <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '10px' }}>
              {curriculo.softSkills.map((sk, i) => (
                 <div key={i} style={{ display: 'flex', alignItems: 'center', background: '#e9ecef', padding: '5px 8px', borderRadius: '4px' }}>
                   <input style={{border: 'none', background: 'transparent', outline: 'none', width: '100px'}} value={sk} onChange={(e) => updateSkill('softSkills', i, e.target.value)} placeholder="Ex: Liderança" />
                   <FaTrash color="red" cursor="pointer" onClick={() => removeArrayItem('softSkills', i)}/>
                 </div>
              ))}
            </div>
            <button onClick={() => addSimples('softSkills')} style={btnStyle('#28a745')}><FaPlus /> Add Soft Skill</button>
          </div>
        </div>

        {/* LADO DIREITO: PREVIEW A4 E DOWNLOAD PDF */}
        <div style={{ flex: '1.2', display: 'flex', flexDirection: 'column', alignItems: 'center', overflowY: 'auto', padding: '20px', backgroundColor: '#525659' }}>
          <button onClick={baixarPDF} style={{ padding: '15px 30px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '30px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
            <FaDownload /> Baixar PDF Padrão RH {authId ? '' : '(Requer Login)'}
          </button>

          {/* CONTAINER DO CURRÍCULO (Tamanho A4 Proporcional) */}
          <div ref={resumeRef} style={{ width: '210mm', minHeight: '297mm', backgroundColor: '#fff', padding: '15mm', boxSizing: 'border-box', boxShadow: '0 0 10px rgba(0,0,0,0.5)', fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", color: '#333' }}>
            
            <header style={{ borderBottom: '2px solid #333', paddingBottom: '10px', marginBottom: '15px' }}>
              <h1 style={{ margin: 0, fontSize: '32px', color: '#222' }}>{curriculo.profile.nome || 'Seu Nome Aqui'}</h1>
              <p style={{ margin: '5px 0 0 0', fontSize: '16px', color: '#555' }}>
                {curriculo.profile.idade && `${curriculo.profile.idade} • `} 
                {curriculo.profile.redesSociais && curriculo.profile.redesSociais.map((r, i) => (
                  <span key={i}>
                    <a href={r.url} target="_blank" rel="noreferrer" style={{color: '#0056b3', textDecoration: 'none'}}>{r.nome}</a>
                    {i < curriculo.profile.redesSociais.length - 1 ? ' | ' : ''}
                  </span>
                ))}
              </p>
            </header>

            {curriculo.bio && (
              <section style={cvSectionStyle}>
                <h3 style={cvHeaderStyle}>Resumo Profissional</h3>
                <p style={{ fontSize: '14px', lineHeight: '1.5', textAlign: 'justify' }}>{curriculo.bio}</p>
              </section>
            )}

            {curriculo.professionalExperience.length > 0 && (
              <section style={cvSectionStyle}>
                <h3 style={cvHeaderStyle}>Experiência Profissional</h3>
                {curriculo.professionalExperience.map((exp, i) => (
                  <div key={i} style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <strong style={{ fontSize: '16px' }}>{exp.cargo} em {exp.empresa}</strong>
                      <span style={{ fontSize: '12px', color: '#666' }}>{formatDate(exp.dataInicio)} - {exp.atual ? 'Atual' : formatDate(exp.dataFim)}</span>
                    </div>
                    <p style={{ margin: '5px 0 0 0', fontSize: '13px', lineHeight: '1.4' }}>{exp.descricao}</p>
                  </div>
                ))}
              </section>
            )}

            {curriculo.academicExperience.length > 0 && (
              <section style={cvSectionStyle}>
                <h3 style={cvHeaderStyle}>Formação Acadêmica</h3>
                {curriculo.academicExperience.map((ac, i) => (
                  <div key={i} style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <strong style={{ fontSize: '15px' }}>{ac.curso}</strong>
                      <span style={{ fontSize: '12px', color: '#666' }}>{formatDate(ac.dataInicio)} - {ac.atual ? 'Atual' : formatDate(ac.dataFim)}</span>
                    </div>
                    <p style={{ margin: '2px 0 0 0', fontSize: '13px' }}>
                      {ac.instituicao} 
                      {ac.linkCertificado && <span> • <a href={ac.linkCertificado} style={{color: '#0056b3'}}>Ver Certificado</a></span>}
                    </p>
                  </div>
                ))}
              </section>
            )}

            {(curriculo.hardSkills.length > 0 || curriculo.softSkills.length > 0) && (
              <section style={cvSectionStyle}>
                <h3 style={cvHeaderStyle}>Competências</h3>
                <div style={{ display: 'flex', gap: '20px' }}>
                  {curriculo.hardSkills.length > 0 && (
                    <div style={{flex: 1}}>
                      <strong style={{fontSize: '13px'}}>Técnicas (Hard Skills)</strong>
                      <p style={{fontSize: '13px', margin:'5px 0'}}>{curriculo.hardSkills.join(' • ')}</p>
                    </div>
                  )}
                  {curriculo.softSkills.length > 0 && (
                    <div style={{flex: 1}}>
                      <strong style={{fontSize: '13px'}}>Comportamentais (Soft Skills)</strong>
                      <p style={{fontSize: '13px', margin:'5px 0'}}>{curriculo.softSkills.join(' • ')}</p>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
      
      {/* RENDER MODAL SE ESTIVER ABERTA */}
      {isLoginModalOpen && (
        <LoginModal 
           onClose={() => setIsLoginModalOpen(false)} 
           onSuccess={onLoginSuccess}
        />
      )}
    </div>
  );
}

// Sub-componente helper
const Input = ({ label, value, onChange, type = 'text', disabled=false }) => (
  <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '10px', flex: 1 }}>
    <label style={labelStyle}>{label}</label>
    <input disabled={disabled} type={type} style={disabled ? {...inputStyle, opacity: 0.5} : inputStyle} value={value || ''} onChange={(e) => onChange(e.target.value)} />
  </div>
);

const formatDate = (val) => {
  if (!val) return '?';
  const parts = val.split('-');
  if (parts.length === 2) return `${parts[1]}/${parts[0]}`;
  return val;
}

// Estilos Reusáveis Left Side
const secaoStyle = { backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #eee' };
const inputStyle = { padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px', width: '100%', boxSizing: 'border-box' };
const labelStyle = { fontSize: '13px', color: '#555', marginBottom: '3px', fontWeight: 'bold' };
const btnStyle = (bg) => ({ padding: '6px 12px', backgroundColor: bg, color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize:'13px', display: 'flex', alignItems: 'center', gap: '5px' });
const cardArrayStyle = { padding: '10px', borderLeft: '3px solid #007BFF', backgroundColor: '#fff', marginBottom: '10px' };

// Estilos Reusáveis Right Side (CV)
const cvSectionStyle = { marginBottom: '20px' };
const cvHeaderStyle = { fontSize: '18px', color: '#111', textTransform: 'uppercase', borderBottom: '1px solid #ddd', paddingBottom: '3px', marginBottom: '10px' };
