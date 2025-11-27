import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/useAuth';

const ModuloEmpenos = () => {
  const { token, apiBaseUrl } = useAuth();
  const [empenos, setEmpenos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [tiposArticulos, setTiposArticulos] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTipoModalOpen, setIsTipoModalOpen] = useState(false);
  const [editingEmpeno, setEditingEmpeno] = useState(null);
  const [selectedUser, setSelectedUser] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    usuarioId: '',
    descripcion: '',
    interes_porcentaje: '',
    meses: '',
    articulos: [{ descripcion: '', tipo_articulo_id: '', valor: '' }]
  });
  const [tipoFormData, setTipoFormData] = useState({
    nombre: ''
  });

  useEffect(() => {
    if (!token) return;
    fetchEmpenos();
    fetchUsuarios();
    fetchTiposArticulos();

  }, [token]);

  const fetchEmpenos = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/empenos`, { headers: { Authorization: `Bearer ${token}` } });
      setEmpenos(response.data);
    } catch (error) {
      console.error('Error fetching empeños:', error);
    }
  };

  const fetchUsuarios = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/usuarios`, { headers: { Authorization: `Bearer ${token}` } });
      setUsuarios(response.data);
    } catch (error) {
      console.error('Error fetching usuarios:', error);
    }
  };

  const fetchTiposArticulos = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/tipos-articulos`, { headers: { Authorization: `Bearer ${token}` } });
      setTiposArticulos(response.data);
    } catch (error) {
      console.error('Error fetching tipos articulos:', error);
    }
  };

  

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEmpeno) {
        await axios.put(`${apiBaseUrl}/empenos/${editingEmpeno.id_empeno}`, formData, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post(`${apiBaseUrl}/empenos`, formData, { headers: { Authorization: `Bearer ${token}` } });
      }
      fetchEmpenos();
      setIsModalOpen(false);
      setEditingEmpeno(null);
      resetForm();
    } catch (error) {
      console.error('Error saving empeño:', error);
    }
  };


  const handleSubmitTipoArticulo = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${apiBaseUrl}/tipos-articulos`, tipoFormData, { headers: { Authorization: `Bearer ${token}` } });
      fetchTiposArticulos();
      setIsTipoModalOpen(false);
      setTipoFormData({ nombre: '' });
    } catch (error) {
      console.error('Error creating tipo de artículo:', error);
      alert(error.response?.data?.error || 'Error al crear tipo de artículo');
    }
  };

  

  

  

  const addArticulo = () => {
    setFormData({
      ...formData,
      articulos: [...formData.articulos, { descripcion: '', tipo_articulo_id: '', valor: '' }]
    });
  };

  const updateArticulo = (index, field, value) => {
    const newArticulos = [...formData.articulos];
    newArticulos[index][field] = value;
    setFormData({ ...formData, articulos: newArticulos });
  };

  const resetForm = () => {
    setFormData({
      usuarioId: '',
      descripcion: '',
      interes_porcentaje: '',
      meses: '',
      articulos: [{ descripcion: '', tipo_articulo_id: '', valor: '' }]
    });
  };

  const filteredEmpenos = selectedUser ? empenos.filter(empeno => empeno.usuario_id === parseInt(selectedUser)) : [];

  const filteredUsuarios = usuarios.filter(u =>
    u.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.identificacion.includes(searchTerm)
  );


  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Empeños por Cliente</h1>
      <div className="flex justify-end gap-2 mb-4">
        <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">Nuevo Empeño</button>
        <button onClick={() => setIsTipoModalOpen(true)} className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">Crear Tipo de Artículo</button>
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Buscar Cliente</label>
        <input
          type="text"
          placeholder="Buscar por nombre o identificación"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full border p-2 rounded"
        />
        {searchTerm && filteredUsuarios.length > 0 && (
          <div className="border rounded mt-2 max-h-40 overflow-y-auto bg-white">
            {filteredUsuarios.map((usuario) => (
              <div
                key={usuario.id_usuario}
                onClick={() => {
                  setSelectedUser(usuario.id_usuario);
                  setSearchTerm('');
                }}
                className="p-2 hover:bg-gray-100 cursor-pointer"
              >
                {usuario.nombres} - {usuario.identificacion}
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedUser && (
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-medium">
            Mostrando empeños de: {usuarios.find(u => u.id_usuario == selectedUser)?.nombres || 'Usuario desconocido'}
          </p>
          <button
            onClick={() => setSelectedUser('')}
            className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
          >
            Cambiar Cliente
          </button>
        </div>
      )}

      {selectedUser && (
        <div className="bg-white shadow-lg rounded-lg p-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID Empeño</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Interés %</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Meses</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Artículos</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Préstamos</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEmpenos.map((empeno, index) => (
                <tr key={empeno.id_empeno} className={`hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{empeno.id_empeno}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(empeno.fecha_empeno).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{empeno.descripcion || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{empeno.interes_porcentaje || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{empeno.meses || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${empeno.estado === 'ACTIVO' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {empeno.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <ul className="list-disc list-inside">
                      {empeno.articulos.map((art) => (
                        <li key={art.id_articulo}>
                          {art.descripcion} ({art.tipo_articulo?.nombre || 'Sin tipo'}) - ${art.valor_avaluo}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {empeno.prestamos.length === 0 ? (
                      <span className="text-gray-500">Sin préstamos</span>
                    ) : (
                      <div className="space-y-1">
                        {empeno.prestamos.map((prestamo) => (
                          <div key={prestamo.id_prestamo} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                            <span className="text-sm font-medium">ID: {prestamo.id_prestamo}</span>
                            <span className="text-sm">${prestamo.valor}</span>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              prestamo.estado === 'ACTIVO' ? 'bg-green-100 text-green-800' :
                              prestamo.estado === 'PAGADO' ? 'bg-blue-100 text-blue-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {prestamo.estado}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-full max-w-md max-h-96 overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingEmpeno ? 'Editar Empeño' : 'Nuevo Empeño'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                value={formData.usuarioId}
                onChange={(e) => setFormData({ ...formData, usuarioId: e.target.value })}
                className="w-full border p-2 rounded"
                required
              >
                <option value="">Seleccionar Usuario</option>
                {usuarios.map((usuario) => (
                  <option key={usuario.id_usuario} value={usuario.id_usuario}>
                    {usuario.nombres}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Descripción del Empeño"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                className="w-full border p-2 rounded"
              />
              <input
                type="number"
                placeholder="Porcentaje de Interés"
                value={formData.interes_porcentaje}
                onChange={(e) => setFormData({ ...formData, interes_porcentaje: e.target.value })}
                className="w-full border p-2 rounded"
                required
              />
              <input
                type="number"
                placeholder="Meses"
                value={formData.meses}
                onChange={(e) => setFormData({ ...formData, meses: e.target.value })}
                className="w-full border p-2 rounded"
                required
              />

              <div>
                <h3 className="text-lg font-semibold">Artículos</h3>
                {formData.articulos.map((articulo, index) => (
                  <div key={index} className="space-y-2 border p-2 rounded mt-2">
                    <input
                      type="text"
                      placeholder="Descripción del Artículo"
                      value={articulo.descripcion}
                      onChange={(e) => updateArticulo(index, 'descripcion', e.target.value)}
                      className="w-full border p-2 rounded"
                      required
                    />
                    <select
                      value={articulo.tipo_articulo_id}
                      onChange={(e) => updateArticulo(index, 'tipo_articulo_id', e.target.value)}
                      className="w-full border p-2 rounded"
                      required
                    >
                      <option value="">Seleccionar Tipo</option>
                      {tiposArticulos.map((tipo) => (
                        <option key={tipo.id_tipo_articulo} value={tipo.id_tipo_articulo}>
                          {tipo.nombre}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Valor Avalúo"
                      value={articulo.valor}
                      onChange={(e) => updateArticulo(index, 'valor', e.target.value)}
                      className="w-full border p-2 rounded"
                      required
                    />
                  </div>
                ))}
                <button type="button" onClick={addArticulo} className="mt-2 bg-green-500 text-white px-4 py-2 rounded">Agregar Artículo</button>
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => { setIsModalOpen(false); setEditingEmpeno(null); resetForm(); }} className="bg-gray-500 text-white px-4 py-2 rounded">Cancelar</button>
                <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}


      {isTipoModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Crear Tipo de Artículo</h2>
            <form onSubmit={handleSubmitTipoArticulo} className="space-y-4">
              <input
                type="text"
                placeholder="Nombre del Tipo"
                value={tipoFormData.nombre}
                onChange={(e) => setTipoFormData({ ...tipoFormData, nombre: e.target.value })}
                className="w-full border p-2 rounded"
                required
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => { setIsTipoModalOpen(false); setTipoFormData({ nombre: '' }); }} className="bg-gray-500 text-white px-4 py-2 rounded">Cancelar</button>
                <button type="submit" className="bg-purple-500 text-white px-4 py-2 rounded">Crear Tipo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModuloEmpenos;
