import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export function Footer() {
    return (
        <footer className="bg-dark text-white py-4 mt-auto">
            <Container>
                <Row>
                    <Col md={4} className="mb-3">
                        <h5>The Heal Kart</h5>
                        <p className="small">
                            Your trusted online pharmacy for medicines, health products, and prescriptions.
                            Trusted medications delivered right to your door.
                        </p>
                        <div className="d-flex gap-2">
                            <i className="fab fa-facebook fa-lg"></i>
                            <i className="fab fa-twitter fa-lg"></i>
                            <i className="fab fa-instagram fa-lg"></i>
                        </div>
                    </Col>
                    <Col md={4} className="mb-3">
                        <h5>Quick Links</h5>
                        <ul className="list-unstyled">
                            <li><Link to="/" className="text-white text-decoration-none">Home</Link></li>
                            <li><Link to="/medicines" className="text-white text-decoration-none">Medicines</Link></li>
                            <li><Link to="/prescription" className="text-white text-decoration-none">Upload Prescription</Link></li>
                            <li><Link to="/about" className="text-white text-decoration-none">About Us</Link></li>
                        </ul>
                    </Col>
                    <Col md={4} className="mb-3">
                        <h5>Contact Us</h5>
                        <p className="small mb-1"><i className="fas fa-phone me-2"></i> +91 8958978607</p>
                        <p className="small mb-1"><i className="fas fa-envelope me-2"></i> admin@thehealkart.com</p>
                        <p className="small"><i className="fas fa-map-marker-alt me-2"></i> JMD Apartment, First Floor 39A, Rajpurkhurd, New Delhi 110068</p>
                    </Col>
                </Row>
                <hr className="my-3 border-secondary" />
                <div className="text-center small">
                    &copy; {new Date().getFullYear()} The Heal Kart. All rights reserved.
                </div>
            </Container>
        </footer>
    );
}
