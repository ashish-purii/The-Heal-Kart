import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Container, Nav, Badge, Button, Dropdown, Form } from 'react-bootstrap';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

const Navigation = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/medicines?search=${encodeURIComponent(searchTerm)}`);
            setSearchTerm(''); // Clear search term after search
        }
    };

    useEffect(() => {
        checkUser();

        const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_OUT') {
                setUser(null);
                setIsAdmin(false);
            } else if (session) {
                setUser(session.user);
                setIsAdmin(session.user.email === 'admin@thehealkart.com');
            }
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            setUser(user);
            setIsAdmin(user.email === 'admin@thehealkart.com');
        }
        setLoading(false); // Set loading to false after checking user
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        localStorage.removeItem('userRole'); // Clear legacy local storage if specific logic still relies on it
        setUser(null);
        setIsAdmin(false);
        navigate('/login');
    };

    return (
        <Navbar bg="light" expand="lg" className="shadow-lg sticky-top">
            <Container>
                <Navbar.Brand as={Link as any} to="/" className="fw-bold text-success fs-3">
                    <i className="fas fa-heartbeat me-2"></i>The Heal Kart
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto align-items-center">
                        <Nav.Link as={Link as any} to="/" className="fw-semibold">Home</Nav.Link>
                        <Nav.Link as={Link as any} to="/medicines" className="fw-semibold">Medicines</Nav.Link>
                        <Nav.Link as={Link as any} to="/prescription" className="fw-semibold">Upload Prescription</Nav.Link>
                        <Nav.Link as={Link as any} to="/about" className="fw-semibold">About Us</Nav.Link>

                        <Nav.Link as={Link as any} to="/cart" className="position-relative me-3">
                            <i className="fas fa-shopping-cart fa-lg text-secondary"></i>
                            <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle">
                                !
                            </Badge>
                        </Nav.Link>

                        {/* Updated Search Form */}
                        <Form className="d-flex me-3" onSubmit={handleSearch}>
                            <Form.Control
                                type="search"
                                placeholder="Search for medicines, products..."
                                className="me-2"
                                aria-label="Search"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <Button variant="outline-success" type="submit">Search</Button>
                        </Form>

                        {user ? (
                            <Dropdown>
                                <Dropdown.Toggle variant="outline-success" id="dropdown-basic">
                                    <i className="fas fa-user me-2"></i> {user.user_metadata?.full_name || "User"}
                                </Dropdown.Toggle>

                                <Dropdown.Menu>
                                    {isAdmin && (
                                        <Dropdown.Item as={Link as any} to="/admin/dashboard">Admin Dashboard</Dropdown.Item>
                                    )}
                                    <Dropdown.Item as={Link as any} to="/profile">My Profile</Dropdown.Item>
                                    <Dropdown.Item as={Link as any} to="/my-orders">My Orders</Dropdown.Item>
                                    <Dropdown.Divider />
                                    <Dropdown.Item onClick={handleLogout}>Logout</Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown>
                        ) : (
                            <div className="d-flex gap-2">
                                <Button variant="outline-primary" as={Link as any} to="/login">Login</Button>
                                <Button variant="success" as={Link as any} to="/register">Sign Up</Button>
                            </div>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default Navigation;
