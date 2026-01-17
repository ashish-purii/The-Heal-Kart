import { Container, Row, Col, Card } from 'react-bootstrap';

const About = () => {
    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={10} lg={8} className="text-center">
                    <h1 className="mb-4">About Us</h1>
                    <Card className="shadow-sm border-0 p-4">
                        <Card.Body>
                            <p className="lead text-muted mb-0">
                                Your trusted online pharmacy for medicines, health products, and prescriptions. Trusted medications delivered right to your door.
                            </p>
                        </Card.Body>
                    </Card>

                    <div className="mt-5 text-start">
                        <h3>Our Mission</h3>
                        <p>
                            To provide accessible, affordable, and authentic healthcare products to every individual.
                            We believe that good health is the foundation of a happy life, and we are committed to
                            making healthcare simple and convenient.
                        </p>

                        <h3 className="mt-4">Why The Heal Kart?</h3>
                        <ul>
                            <li><strong>Authenticity Guaranteed:</strong> We source directly from authorized distributors.</li>
                            <li><strong>Fast Delivery:</strong> We understand the urgency of medicines.</li>
                            <li><strong>Privacy:</strong> Your health data and prescriptions are kept confidential.</li>
                        </ul>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default About;
