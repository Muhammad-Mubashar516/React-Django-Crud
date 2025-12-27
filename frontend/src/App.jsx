import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import './App.css';

// 👇 Fetch Function Updated (Search Query accept karega)
const fetchProducts = async ({ queryKey }) => {
  const [_, searchTerm] = queryKey; // Search text nikala
  // Backend URL: /products/?search=iphone
  const res = await api.get(`/products/?search=${searchTerm || ""}`);
  return res.data;
};

function App() {
  const queryClient = useQueryClient();
  
  // --- STATES ---
  const [search, setSearch] = useState(""); // 🔍 Search State
  
  const [form, setForm] = useState({ name: "", price: "", description: "" });
  const [image, setImage] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [editId, setEditId] = useState(null);

  // --- 1. READ (With Search) ---
  const { data: products, isLoading, isError } = useQuery({
    queryKey: ['products', search], // 👈 Jab 'search' badlega, data khud refresh hoga
    queryFn: fetchProducts,
    keepPreviousData: true // Type karte waqt purana data gayab na ho
  });

  // --- 2. CREATE / UPDATE ---
  const saveMutation = useMutation({
    mutationFn: async (formData) => {
      if (editId) {
        return api.patch(`/products/${editId}/`, formData);
      } else {
        return api.post('/products/', formData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      setForm({ name: "", price: "", description: "" });
      setImage(null); setPdf(null);
      document.getElementById("imgInput").value = "";
      document.getElementById("pdfInput").value = "";
      setEditId(null);
      alert(editId ? "Updated!" : "Added!");
    },
    onError: () => alert("Failed to save.")
  });

  // --- 3. DELETE ---
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return api.delete(`/products/${id}/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      alert("Deleted!");
    }
  });

  // Handlers
  const handleSubmit = (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', form.name);
    data.append('price', form.price);
    data.append('description', form.description);
    if (image) data.append('image', image);
    if (pdf) data.append('pdf', pdf);
    saveMutation.mutate(data);
  };

  const handleEdit = (p) => {
    setForm({ name: p.name, price: p.price, description: p.description });
    setEditId(p.id);
    setImage(null); setPdf(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <Navbar />
      
      <div className="container">
        
        {/* --- 🔍 SEARCH BAR --- */}
        <div className="search-container">
            <input 
                type="text" 
                placeholder="🔍 Search products..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)} // Type karte hi search chalega
                className="search-input"
            />
        </div>

        {/* --- FORM SECTION --- */}
        <div className="form-box">
          <h2>{editId ? "✏️ Edit Product" : "➕ Add New Product"}</h2>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input placeholder="Name" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              <input placeholder="Price" type="number" required value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
            </div>
            <textarea placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            
            <div className="file-group">
              <label>Image:</label> <input id="imgInput" type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
            </div>
            <div className="file-group">
              <label>PDF:</label> <input id="pdfInput" type="file" accept="application/pdf" onChange={e => setPdf(e.target.files[0])} />
            </div>

            <div className="btn-group">
              <button type="submit" className="btn-save">{saveMutation.isPending ? "Saving..." : (editId ? "Update" : "Add")}</button>
              {editId && <button type="button" onClick={() => {setEditId(null); setForm({name:"", price:"", description:""})}} className="btn-cancel">Cancel</button>}
            </div>
          </form>
        </div>

        {/* --- PRODUCT GRID --- */}
        <h2 className="section-title">Shop Products</h2>
        
        {isLoading ? <h3 className="loading">Loading...</h3> : null}
        
        <div className="grid">
          {products?.length > 0 ? (
            products.map((p) => (
                <div key={p.id} className="card">
                <div className="card-img-box">
                    {p.image ? <img src={p.image} alt={p.name} /> : <div className="no-img">No Image</div>}
                </div>
                <div className="card-body">
                    <h3>{p.name}</h3>
                    <p className="price">${p.price}</p>
                    <p className="desc">{p.description}</p>
                    {p.pdf ? <a href={p.pdf} target="_blank" className="pdf-link">📄 Manual</a> : <span className="no-pdf">No Manual</span>}
                    <div className="card-actions">
                    <button onClick={() => handleEdit(p)} className="btn-edit">Edit</button>
                    <button onClick={() => deleteMutation.mutate(p.id)} className="btn-delete">Delete</button>
                    </div>
                </div>
                </div>
            ))
          ) : (
            // 👇 NO RESULT FOUND MESSAGE
            !isLoading && (
                <div className="no-results">
                    <h3>🚫 No Products Found</h3>
                    <p>Try searching for "Phone", "Laptop" etc.</p>
                </div>
            )
          )}
        </div>

      </div>
      <Footer />
    </div>
  );
}

export default App;