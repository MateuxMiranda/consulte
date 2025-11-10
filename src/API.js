import React, { useState } from 'react';
import Barcode from 'react-barcode';
import './App.css';

// Declara o componente principal ConsultaCodigoDeBarras
const ConsultaCodigoDeBarras = () => {

  const [codigo, setCodigo] = useState('');
  const [produto, setProduto] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [historico, setHistorico] = useState([]);

  // ======= Função que busca o produto na API =======
  const buscarProduto = async () => {
    if (!codigo.trim()) {
      setErro('Digite um código de barras válido.');
      return;
    }

    setErro(null);
    setCarregando(true);
    setProduto(null);

    try {
      const resposta = await fetch(`https://world.openfoodfacts.org/api/v0/product/${codigo}.json`);
      const dados = await resposta.json();

      if (dados.status === 0) {
        throw new Error('Produto não encontrado.');
      }

      setProduto(dados.product);

      setHistorico((prev) => [
        {
          codigo: codigo,
          nome: dados.product.product_name || 'Nome não disponível',
          data: new Date().toLocaleString('pt-BR'),
        },
        ...prev,
      ]);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  };

  // ======= Retorno (estrutura visual do componente) =======
  return (
    <div className="container">
      <div className="titulo-container">
        <h2 className="titulo">Consulta de Produto - Consulte Já</h2>
      </div>

      <div className="busca">
        <input
          type="text"
          placeholder="Digite o código de barras (ex: 5449000000996)"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
        />
        <button onClick={buscarProduto}>Buscar</button>
      </div>

      {carregando && <p>🔄 Carregando...</p>}
      {erro && <p className="erro">❌ {erro}</p>}

      {produto && (
        <div className="resultado">
          <h3>{produto.product_name || 'Nome não disponível'}</h3>

          {produto.image_url && (
            <img
              src={produto.image_url}
              alt={produto.product_name}
              style={{ maxWidth: '200px', marginBottom: '10px' }}
            />
          )}

          <p><strong>Marca:</strong> {produto.brands || 'Desconhecida'}</p>
          <p><strong>Código:</strong> {produto.code}</p>
          <p><strong>País:</strong> {produto.countries || 'Não informado'}</p>
          <p><strong>Ingredientes:</strong> {produto.ingredients_text || 'Não disponível'}</p>
          <p><strong>Nível Nutri-Score:</strong> {produto.nutriscore_grade?.toUpperCase() || 'N/A'}</p>

          {/* === CÓDIGO DE BARRAS GERADO === */}
          <div className="barcode-container" style={{ marginTop: '20px' }}>
            <h4>🧾 Código de Barras:</h4>
            <Barcode 
              value={produto.code}
              format="EAN13"
              width={2}         // espessura das barras
              height={100}       // altura do código
              displayValue={true} // mostra os números embaixo
              background="#ffffff"
            />
          </div>
        </div>
      )}

      {historico.length > 0 && (
        <div className="historico">
          <h3>📜 Histórico de Consultas</h3>
          <ul>
            {historico.map((item, index) => (
              <li key={index}>
                <strong>{item.nome}</strong> <br />
                Código: {item.codigo} <br />
                <small>⏰ {item.data}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ConsultaCodigoDeBarras;
