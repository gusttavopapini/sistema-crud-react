import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { curriculoService } from '../services/curriculoService';
import { Curriculo } from '../models/Curriculo';
import { BarraForcaBio } from '../components/BarraForcaBio';
import LoginModal from '../components/LoginModal';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { FaTrash, FaPlus, FaDownload, FaArrowLeft, FaUser, FaSearchPlus, FaSearchMinus, FaExpand, FaCompress } from 'react-icons/fa';


export default function ConstrutorCurriculo() {
  const { id } = useParams();
  const nav = useNavigate();
  // Avalia dinamicamente e reage a mudança de auth se rolar na tela
  const [authId, setAuthId] = useState(sessionStorage.getItem('auth_id'));
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [zoom, setZoom] = useState(0.7);
  const [isFullscreen, setIsFullscreen] = useState(false);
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

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 60px)', overflow: 'hidden' }}>
        
      {/* LADO ESQUERDO: EDITOR */}
      <div style={{ flex: '1', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border)', backgroundColor: 'rgba(15, 23, 42, 0.4)', position: 'relative', overflow: 'hidden' }}>

        {/* Área scrolável do formulário */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', paddingBottom: '16px', display: 'flex', flexDirection: 'column' }}>

        {authId && (
          <button onClick={() => nav('/usuario/curriculos')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '16px', fontSize: '14px', padding: 0 }}>
            <FaArrowLeft size={13} /> Voltar para Lista
          </button>
        )}

        <h2 style={{ color: 'var(--text-primary)', marginBottom: '4px', fontSize: '1.25rem' }}>Preencha os Dados</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.5' }}>
          Tudo que você preencher é salvo ao lado automaticamente.
        </p>
          
        {/* SEÇÃO: Perfil Básico */}
        <div className="glass-panel" style={secaoStyle}>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '16px', fontSize: '1rem' }}>Perfil Básico</h3>
          <Input label="Nome Completo" value={curriculo.profile.nome} onChange={(v) => updateField('profile', 'nome', v)} />
          <Input label="Ocupação atual" value={curriculo.profile.idade} onChange={(v) => updateField('profile', 'idade', v)} />

          <h4 style={{ marginTop: '18px', marginBottom: '10px', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Redes Sociais &amp; Links</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
            {(curriculo.profile.redesSociais || []).map((r, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <select value={r.nome} onChange={(e) => updateRedeSocial(i, 'nome', e.target.value)} className="form-input" style={{ flex: '0 0 120px', padding: '8px' }}>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="GitHub">GitHub</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Portfolio">Portfólio</option>
                  <option value="Outro">Outro</option>
                </select>
                <input className="form-input" style={{ flex: 1, minWidth: 0, padding: '8px' }} placeholder="https://..." value={r.url} onChange={(e) => updateRedeSocial(i, 'url', e.target.value)} />
                <button onClick={() => removeRedeSocial(i)} className="btn btn-danger" style={{ flexShrink: 0, padding: '8px 10px' }}><FaTrash size={13} /></button>
              </div>
            ))}
          </div>
          <button onClick={addRedeSocialHelper} className="btn" style={btnAddStyle}><FaPlus size={13} /> Adicionar Link</button>
        </div>

        {/* SEÇÃO: Bio */}
        <div className="glass-panel" style={secaoStyle}>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '12px', fontSize: '1rem' }}>Sobre Mim (Bio)</h3>
          <textarea
            className="form-input"
            style={{ height: '110px', resize: 'vertical', marginBottom: '10px', lineHeight: '1.5' }}
            value={curriculo.bio}
            onChange={(e) => updateField('bio', null, e.target.value)}
            placeholder="Resuma quem você é, suas ambições..."
          />
          <BarraForcaBio texto={curriculo.bio || ''} />
        </div>

        {/* SEÇÃO: Experiência Profissional */}
        <div className="glass-panel" style={secaoStyle}>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '16px', fontSize: '1rem' }}>Experiência Profissional</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '14px' }}>
            {curriculo.professionalExperience.map((exp, i) => (
              <div key={i} style={cardArrayStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Experiência #{i + 1}</span>
                  <button onClick={() => removeArrayItem('professionalExperience', i)} className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '12px' }}><FaTrash size={12} /></button>
                </div>
                <Input label="Empresa" value={exp.empresa} onChange={(v) => updateArrayItem('professionalExperience', i, 'empresa', v)} />
                <Input label="Cargo" value={exp.cargo} onChange={(v) => updateArrayItem('professionalExperience', i, 'cargo', v)} />
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <div style={{ flex: '1 1 120px', minWidth: 0 }}>
                    <Input type="month" label="Início" value={exp.dataInicio} onChange={(v) => updateArrayItem('professionalExperience', i, 'dataInicio', v)} />
                  </div>
                  <div style={{ flex: '1 1 120px', minWidth: 0 }}>
                    <Input type="month" label="Fim" value={exp.dataFim} onChange={(v) => updateArrayItem('professionalExperience', i, 'dataFim', v)} disabled={exp.atual} />
                  </div>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', paddingBottom: '10px', whiteSpace: 'nowrap' }}>
                    <input type="checkbox" checked={exp.atual} onChange={(e) => updateArrayItem('professionalExperience', i, 'atual', e.target.checked)} /> Atual
                  </label>
                </div>
                <label className="form-label" style={{ marginBottom: '4px' }}>O que você fez?</label>
                <textarea className="form-input" style={{ height: '60px', resize: 'vertical' }} value={exp.descricao} onChange={(e) => updateArrayItem('professionalExperience', i, 'descricao', e.target.value)} />
              </div>
            ))}
          </div>
          <button onClick={() => addArrayItem('professionalExperience', { empresa:'', cargo:'', dataInicio:'', dataFim:'', descricao:'', atual: false })} className="btn" style={btnAddStyle}><FaPlus size={13} /> Add Experiência</button>
        </div>

        {/* SEÇÃO: Formação Acadêmica */}
        <div className="glass-panel" style={secaoStyle}>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '16px', fontSize: '1rem' }}>Formação Acadêmica</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '14px' }}>
            {curriculo.academicExperience.map((ac, i) => (
              <div key={i} style={cardArrayStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Formação #{i + 1}</span>
                  <button onClick={() => removeArrayItem('academicExperience', i)} className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '12px' }}><FaTrash size={12} /></button>
                </div>
                <Input label="Instituição" value={ac.instituicao} onChange={(v) => updateArrayItem('academicExperience', i, 'instituicao', v)} />
                <Input label="Curso/Grau" value={ac.curso} onChange={(v) => updateArrayItem('academicExperience', i, 'curso', v)} />
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <div style={{ flex: '1 1 120px', minWidth: 0 }}>
                    <Input type="month" label="Início" value={ac.dataInicio} onChange={(v) => updateArrayItem('academicExperience', i, 'dataInicio', v)} />
                  </div>
                  <div style={{ flex: '1 1 120px', minWidth: 0 }}>
                    <Input type="month" label="Fim" value={ac.dataFim} onChange={(v) => updateArrayItem('academicExperience', i, 'dataFim', v)} disabled={ac.atual} />
                  </div>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', paddingBottom: '10px', whiteSpace: 'nowrap' }}>
                    <input type="checkbox" checked={ac.atual} onChange={(e) => updateArrayItem('academicExperience', i, 'atual', e.target.checked)} /> Atual
                  </label>
                </div>
                <Input label="Link do Certificado (Opcional)" value={ac.linkCertificado} onChange={(v) => updateArrayItem('academicExperience', i, 'linkCertificado', v)} />
              </div>
            ))}
          </div>
          <button onClick={() => addArrayItem('academicExperience', { instituicao:'', curso:'', dataInicio:'', dataFim:'', linkCertificado:'', atual: false })} className="btn" style={btnAddStyle}><FaPlus size={13} /> Add Formação</button>
        </div>

          <div className="glass-panel" style={{ ...secaoStyle, marginBottom: '8px' }}>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '12px', fontSize: '1rem' }}>Hard Skills (Técnicas)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', minHeight: '36px' }}>
              {curriculo.hardSkills.map((sk, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', background: 'rgba(79,70,229,0.15)', border: '1px solid rgba(79,70,229,0.4)', padding: '5px 10px', borderRadius: '20px', gap: '6px' }}>
                  <input style={{ border: 'none', background: 'transparent', outline: 'none', width: '90px', color: 'var(--text-primary)', fontSize: '13px' }} value={sk} onChange={(e) => updateSkill('hardSkills', i, e.target.value)} placeholder="Ex: React.js" />
                  <FaTrash size={11} color="var(--danger)" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => removeArrayItem('hardSkills', i)} />
                </div>
              ))}
            </div>
            <button onClick={() => addSimples('hardSkills')} className="btn" style={btnAddSuccessStyle}><FaPlus size={13} /> Add Hard Skill</button>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '24px', marginBottom: '12px', fontSize: '1rem' }}>Soft Skills (Comportamentais)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', minHeight: '36px' }}>
              {curriculo.softSkills.map((sk, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.35)', padding: '5px 10px', borderRadius: '20px', gap: '6px' }}>
                  <input style={{ border: 'none', background: 'transparent', outline: 'none', width: '90px', color: 'var(--text-primary)', fontSize: '13px' }} value={sk} onChange={(e) => updateSkill('softSkills', i, e.target.value)} placeholder="Ex: Liderança" />
                  <FaTrash size={11} color="var(--danger)" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => removeArrayItem('softSkills', i)} />
                </div>
              ))}
            </div>
            <button onClick={() => addSimples('softSkills')} className="btn" style={btnAddSuccessStyle}><FaPlus size={13} /> Add Soft Skill</button>
          </div>

        </div> {/* fim scrollable */}

        {/* BOTÃO FIXO NO FUNDO DA COLUNA */}
        <button
          onClick={baixarPDF}
          style={{
            width: '100%',
            padding: '18px',
            background: authId
              ? 'linear-gradient(90deg, var(--primary), #6366f1)'
              : 'rgba(79,70,229,0.3)',
            color: 'white',
            border: 'none',
            borderRadius: 0,
            cursor: 'pointer',
            fontSize: '15px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            letterSpacing: '0.03em',
            transition: 'opacity 0.2s',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
        >
          <FaDownload size={16} />
          {authId ? 'Baixar PDF Padrão RH' : 'Fazer Login para Baixar PDF'}
        </button>

      </div> {/* fim lado esquerdo */}

      {/* LADO DIREITO: PREVIEW A4 */}
      <div
        style={{
          flex: '1.2',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--bg-color)',
          backgroundImage: 'radial-gradient(at 100% 100%, hsla(253,16%,7%,1) 0, transparent 50%)',
          overflow: 'hidden',
          position: isFullscreen ? 'fixed' : 'relative',
          inset: isFullscreen ? '0' : 'auto',
          zIndex: isFullscreen ? 2000 : 'auto',
        }}
      >
        {/* TOOLBAR DE CONTROLES */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'rgba(15,23,42,0.8)',
          backdropFilter: 'blur(10px)',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Visualização do Currículo
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {/* Zoom out */}
            <button
              onClick={() => setZoom(z => Math.max(0.3, parseFloat((z - 0.1).toFixed(1))))}
              style={toolbarBtnStyle}
              title="Diminuir zoom"
            >
              <FaSearchMinus size={13} />
            </button>

            {/* Zoom label */}
            <span style={{ fontSize: '12px', color: 'var(--text-primary)', minWidth: '40px', textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
              {Math.round(zoom * 100)}%
            </span>

            {/* Zoom in */}
            <button
              onClick={() => setZoom(z => Math.min(1.5, parseFloat((z + 0.1).toFixed(1))))}
              style={toolbarBtnStyle}
              title="Aumentar zoom"
            >
              <FaSearchPlus size={13} />
            </button>

            {/* Separator */}
            <div style={{ width: '1px', height: '20px', backgroundColor: 'var(--border)', margin: '0 6px' }} />

            {/* Fullscreen */}
            <button
              onClick={() => setIsFullscreen(f => !f)}
              style={toolbarBtnStyle}
              title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            >
              {isFullscreen ? <FaCompress size={13} /> : <FaExpand size={13} />}
            </button>
          </div>
        </div>

        {/* ÁREA SCROLLÁVEL DO PREVIEW */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', padding: '24px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
          {/* CONTAINER DO CURRÍCULO (Tamanho A4 com zoom) */}
          <div
            ref={resumeRef}
            style={{
              width: '210mm',
              minHeight: '297mm',
              backgroundColor: '#fff',
              padding: '15mm',
              boxSizing: 'border-box',
              boxShadow: '0 4px 30px rgba(0,0,0,0.5)',
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
              color: '#333',
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
              marginBottom: `calc((${zoom} - 1) * 297mm)`,
              flexShrink: 0,
            }}
          >
            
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
          </div>  {/* fim A4 */}
        </div>  {/* fim scrollável */}

      </div>  {/* fim coluna direita */}

      {isLoginModalOpen && (
        <LoginModal 
           onClose={() => setIsLoginModalOpen(false)} 
           onSuccess={onLoginSuccess}
        />
      )}
    </div>
  );
}

const Input = ({ label, value, onChange, type = 'text', disabled=false }) => (
  <div className="form-group" style={{ marginBottom: '10px', flex: 1, width: '100%' }}>
    <label className="form-label" style={{ marginBottom: '5px', display: 'block' }}>{label}</label>
    <input disabled={disabled} type={type} className="form-input" style={disabled ? {opacity: 0.5, padding: '8px'} : {padding: '8px'}} value={value || ''} onChange={(e) => onChange(e.target.value)} />
  </div>
);

const formatDate = (val) => {
  if (!val) return '?';
  const parts = val.split('-');
  if (parts.length === 2) return `${parts[1]}/${parts[0]}`;
  return val;
}

// Estilos Reusáveis Left Side
const secaoStyle = { padding: '20px', marginBottom: '16px', border: 'none' };
const cardArrayStyle = { padding: '14px', borderLeft: '3px solid var(--primary)', backgroundColor: 'rgba(255,255,255,0.03)', marginBottom: '0', borderRadius: '0 8px 8px 0' };
const btnAddStyle = { background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '6px 14px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
const btnAddSuccessStyle = { background: 'transparent', border: '1px solid var(--success)', color: 'var(--success)', padding: '6px 14px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' };
const toolbarBtnStyle = { background: 'rgba(255,255,255,0.07)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '5px 9px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, transition: 'background 0.15s' };

// Estilos Reusáveis Right Side (CV)
const cvSectionStyle = { marginBottom: '20px' };
const cvHeaderStyle = { fontSize: '18px', color: '#111', textTransform: 'uppercase', borderBottom: '1px solid #ddd', paddingBottom: '3px', marginBottom: '10px' };
