import { useState, useEffect } from 'react';
import { Container, Table, Badge, Spinner, Alert, Button, Modal } from 'react-bootstrap';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

const MyOrders = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            alert("Please login to view orders.");
            navigate('/login');
            return;
        }

        const { data, error } = await supabase
            .from('orders')
            .select(`
                *,
                order_items (
                    *,
                    products (name)
                )
            `)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching orders:", error);
            // alert("Failed to fetch orders.");
        } else {
            setOrders(data || []);
        }
        setLoading(false);
    };

    const openDetails = (order: any) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Pending': return 'warning';
            case 'Shipped': return 'info';
            case 'Delivered': return 'success';
            case 'Cancelled': return 'danger';
            default: return 'secondary';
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
            <h2 className="mb-4">My Orders</h2>

            {orders.length === 0 ? (
                <Alert variant="info">You haven't placed any orders yet.</Alert>
            ) : (
                <Table responsive hover>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order.id}>
                                <td><small>{order.id.slice(0, 8)}...</small></td>
                                <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                <td>₹{order.total_amount}</td>
                                <td>
                                    <Badge bg={getStatusBadge(order.status)}>{order.status}</Badge>
                                </td>
                                <td>
                                    <Button variant="outline-primary" size="sm" onClick={() => openDetails(order)}>
                                        View Details
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            {/* Order Details Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Order Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedOrder && (
                        <>
                            <div className="mb-4">
                                <h5>Shipping Information</h5>
                                <p className="mb-1"><strong>Address:</strong> {selectedOrder.address}</p>
                                {selectedOrder.details && <p className="mb-1"><strong>Notes:</strong> {selectedOrder.details}</p>}
                                <p><strong>Order Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                            </div>

                            <div className="mb-4">
                                <h5>Items</h5>
                                <Table size="sm" striped>
                                    <thead>
                                        <tr>
                                            <th>Product</th>
                                            <th>Price</th>
                                            <th>Qty</th>
                                            <th>Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedOrder.order_items.map((item: any) => (
                                            <tr key={item.id}>
                                                <td>{item.product_name}</td>
                                                <td>₹{item.price}</td>
                                                <td>{item.quantity}</td>
                                                <td>₹{item.price * item.quantity}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr>
                                            <td colSpan={3} className="text-end fw-bold">Total:</td>
                                            <td className="fw-bold">₹{selectedOrder.total_amount}</td>
                                        </tr>
                                    </tfoot>
                                </Table>
                            </div>
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default MyOrders;
