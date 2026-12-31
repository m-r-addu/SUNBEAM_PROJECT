
import { useState } from "react";
import Header from "../../components/header/header";
import Decoration from "../../../commoncomponents/footerdecoration/footerdecoration";

import {
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  Send
} from "lucide-react";

import "./contact.css";

const contactDetails = [
  {
    title: "Email Us",
    description: "Contact our support team",
    detail: "Add your support email",
    icon: Mail,
    color: "purple"
  },
  {
    title: "Call Us",
    description: "Speak with our team",
    detail: "Add your contact number",
    icon: Phone,
    color: "blue"
  },
  {
    title: "Visit Us",
    description: "Visit our institute",
    detail: "Sunbeam Institute",
    icon: MapPin,
    color: "green"
  }
];

export default function Contact() {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const [status, setStatus] = useState("");

  // Handle input changes

  function handleChange(event) {

    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));

    setStatus("");
  }

  // Handle form submission

  function handleSubmit(event) {

    event.preventDefault();

    setStatus(
      "Form validated successfully. Backend connection is pending."
    );
  }

  return (
    <>
      <Header />

      <div className="contact-page">

        {/* Heading Section */}

        <section className="contact-hero">

          <div className="contact-badge">
            <MessageCircle size={20} />
            <span>We're Here to Help You</span>
          </div>

          <h1 className="contact-title">
            Let's Get in <span>Touch</span>
          </h1>

          <p className="contact-description">
            Have questions about CourseHub?
            We'd love to hear from you.
            Connect with our team for support,
            suggestions and inquiries.
          </p>

        </section>


        {/* Contact Information Cards */}

        <section className="contact-info">

          {contactDetails.map((contact) => {

            const Icon = contact.icon;

            return (
              <div
                className="contact-card"
                key={contact.title}
              >

                <div
                  className={`contact-icon contact-${contact.color}`}
                >
                  <Icon size={30} strokeWidth={2.3} />
                </div>

                <h3>{contact.title}</h3>

                <p>{contact.description}</p>

                <span>{contact.detail}</span>

              </div>
            );
          })}

        </section>


        {/* Contact Form */}

        <section className="contact-form-container">

          <div className="contact-form-heading">

            <h2>Send Us a Message</h2>

            <p>
              Fill out the form below to connect
              with our team.
            </p>

          </div>

          <form
            className="contact-form"
            onSubmit={handleSubmit}
          >

            <div className="contact-form-grid">

              {/* Full Name */}

              <div className="contact-form-group">

                <label htmlFor="contact-name">
                  Full Name
                </label>

                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* Email */}

              <div className="contact-form-group">

                <label htmlFor="contact-email">
                  Email Address
                </label>

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* Phone Number */}

              <div className="contact-form-group">

                <label htmlFor="contact-phone">
                  Phone Number
                </label>

                <input
                  id="contact-phone"
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />

              </div>


              {/* Subject */}

              <div className="contact-form-group">

                <label htmlFor="contact-subject">
                  Subject
                </label>

                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  placeholder="Enter your subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>


            {/* Message */}

            <div className="contact-form-group">

              <label htmlFor="contact-message">
                Your Message
              </label>

              <textarea
                id="contact-message"
                name="message"
                rows="5"
                placeholder="Write your message here..."
                value={formData.message}
                onChange={handleChange}
                required
              />

            </div>


            {/* Submit Button */}

            <button
              type="submit"
              className="contact-submit-btn"
            >
              <Send size={19} />
              Submit
            </button>

            {status && (
              <p className="contact-status" role="status">
                {status}
              </p>
            )}

          </form>

        </section>


        {/* Decorative Footer */}

        <Decoration/>

      </div>
    </>
  );
}
