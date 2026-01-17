import { Container, Card, Row, Col, Button } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('userRole');
        navigate('/login');
    };

    return (
        <Container className="py-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Admin Dashboard</h2>
                <div>
                    <Button as={Link as any} to="/admin/add-product" variant="success" className="me-2">Add Medicine</Button>
                    <Button variant="danger" onClick={handleLogout}>Logout</Button>
                </div>
            </div>

            <Row>
                <Col md={4} className="mb-4">
                    <Card className="bg-primary text-white h-100 shadow-sm">
                        <Card.Body>
                            <Card.Title>Total Orders</Card.Title>
                            <h2 className="display-4">12</h2>
                            <p className="mb-0">Pending Processing</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={6} lg={4} className="mb-4">
                    <Card className="h-100 shadow-sm text-center p-4">
                        <Card.Body>
                            <h3 className="mb-3">Manage Orders</h3>
                            <p className="text-muted mb-4">
                                View all customer orders, check details, and update shipping status.
                            </p>
                            <Button variant="primary" as={Link as any} to="/admin/orders">
                                View Orders
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={6} lg={4} className="mb-4">
                    <Card className="h-100 shadow-sm text-center p-4">
                        <Card.Body>
                            <h3 className="mb-3">Prescriptions</h3>
                            <p className="text-muted mb-4">
                                Review uploaded prescriptions from users.
                            </p>
                            <Button variant="info" className="text-white" as={Link as any} to="/admin/prescriptions">
                                Review Uploads
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={6} lg={4} className="mb-4">
                    <Card className="h-100 shadow-sm text-center p-4">
                        <Card.Body>
                            <h3 className="mb-3">Manage Products</h3>
                            <p className="text-muted mb-4">
                                View and delete medicines from the catalog.
                            </p>
                            <Button variant="warning" className="text-white" as={Link as any} to="/admin/products">
                                View Products
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={6} lg={4} className="mb-4">
                    <Card className="bg-success text-white h-100 shadow-sm">
                        <Card.Body>
                            <Card.Title>Total Products</Card.Title>
                            <h2 className="display-4">45</h2>
                            <p className="mb-0">Active in Store</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4} className="mb-4">
                    <Card className="bg-warning text-dark h-100 shadow-sm">
                        <Card.Body>
                            <Card.Title>Users</Card.Title>
                            <h2 className="display-4">120</h2>
                            <p className="mb-0">Registered Customers</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <h3 className="mt-4 mb-3">Recent Actions</h3>
            <Card className="shadow-sm">
                <Card.Body>
                    <p className="text-muted">No recent actions to display.</p>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default Dashboard;
