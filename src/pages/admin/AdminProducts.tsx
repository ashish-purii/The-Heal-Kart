import { useState, useEffect } from 'react';
import { Container, Table, Button, Spinner, Alert, Modal } from 'react-bootstrap';
import { supabase } from '../../lib/supabaseClient';

const AdminProducts = () => {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState<any>(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching products:", error);
            alert("Failed to fetch products.");
        } else {
            setProducts(data || []);
        }
        setLoading(false);
    };

    const confirmDelete = (product: any) => {
        setProductToDelete(product);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        if (!productToDelete) return;

        try {
            // Delete from Database
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', productToDelete.id);

            if (error) throw error;

            // Optional: Delete image from Storage if it exists and path can be parsed
            // Keeping it simple for MVP: just DB delete removes it from store listings.

            setProducts(products.filter(p => p.id !== productToDelete.id));
            setShowDeleteModal(false);
            setProductToDelete(null);
            alert("Product deleted successfully.");

        } catch (error: any) {
            console.error("Error deleting product:", error);
            alert("Failed to delete product: " + error.message);
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="success" />
            </Container>
        );
    }

    return (
        <Container className="py-5">
            <h2 className="mb-4">Manage Products</h2>

            {products.length === 0 ? (
                <Alert variant="info">No products found.</Alert>
            ) : (
                <Table responsive hover>
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Description</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((p) => (
                            <tr key={p.id}>
                                <td>
                                    <img
                                        src={p.image_url || 'https://via.placeholder.com/50'}
                                        alt={p.name}
                                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                                    />
                                </td>
                                <td>{p.name}</td>
                                <td>₹{p.price}</td>
                                <td><small className="text-muted">{p.description?.slice(0, 50)}...</small></td>
                                <td>
                                    <Button variant="danger" size="sm" onClick={() => confirmDelete(p)}>
                                        Delete
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            {/* Delete Confirmation Modal */}
            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Delete</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    Are you sure you want to delete <strong>{productToDelete?.name}</strong>?
                    This action cannot be undone.
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={handleDelete}>
                        Delete Product
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default AdminProducts;
