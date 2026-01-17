import { useState, useEffect } from 'react';
import { Container, Table, Button, Badge, Spinner, Alert, Modal } from 'react-bootstrap';
import { supabase } from '../../lib/supabaseClient';

const AdminOrders = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<any>(null); // For Modal
    const [showModal, setShowModal] = useState(false);
    const [statusUpdating, setStatusUpdating] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        // In a real app, you might check if user is admin here again or in RLS
        const { data, error } = await supabase
            .from('orders')
            .select(`
                *,
                order_items (
                    *,
                    products (name)
                )
            `)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching orders:", error);
            alert("Failed to fetch orders.");
        } else {
            setOrders(data || []);
        }
        setLoading(false);
    };

    const handleStatusUpdate = async (orderId: string, newStatus: string) => {
        setStatusUpdating(true);
        const { error } = await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', orderId);

        if (error) {
            console.error("Error updating status:", error);
            alert("Failed to update status.");
        } else {
            // Update local state
            setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            if (selectedOrder && selectedOrder.id === orderId) {
                setSelectedOrder({ ...selectedOrder, status: newStatus });
            }
        }
        setStatusUpdating(false);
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
            <h2 className="mb-4">Manage Orders</h2>

            {orders.length === 0 ? (
                <Alert variant="info">No orders found.</Alert>
            ) : (
                <Table responsive hover>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Customer</th>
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
                                <td>{order.full_name}</td>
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
                                <h5>Customer Information</h5>
                                <p className="mb-1"><strong>Name:</strong> {selectedOrder.full_name}</p>
                                <p className="mb-1"><strong>Address:</strong> {selectedOrder.address}</p>
                                {selectedOrder.details && <p className="mb-1"><strong>Notes:</strong> {selectedOrder.details}</p>}
                                <p><strong>Order Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                            </div>

                            <div className="mb-4">
                                <h5>Order Items</h5>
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

                            <div className="mb-3 p-3 bg-light rounded">
                                <h5>Update Status</h5>
                                <div className="d-flex gap-2">
                                    {['Pending', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
                                        <Button
                                            key={status}
                                            variant={selectedOrder.status === status ? getStatusBadge(status) : `outline-${getStatusBadge(status)}`}
                                            size="sm"
                                            onClick={() => handleStatusUpdate(selectedOrder.id, status)}
                                            disabled={statusUpdating || selectedOrder.status === status}
                                        >
                                            {status}
                                        </Button>
                                    ))}
                                </div>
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

export default AdminOrders;
