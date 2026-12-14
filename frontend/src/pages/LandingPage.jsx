import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/landing/Header';
import Hero from '../components/landing/Hero';
import BusinessStrip from '../components/landing/BusinessStrip';
import BusinessChallenges from '../components/landing/BusinessChallenges';
import ScaleFramework from '../components/landing/ScaleFramework';
import Services from '../components/landing/Services';
import TransformationProcess from '../components/landing/TransformationProcess';
import Founder from '../components/landing/Founder';
import EnquiryForm from '../components/landing/EnquiryForm';
import Footer from '../components/landing/Footer';

export default function LandingPage() {
  const { hash } = useLocation();

  // Plain #anchors work natively; this covers opening the page directly on a #section URL.
  useEffect(() => {
    if (hash.length > 1) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);

  return (
    <div className="ng">
      <Header />
      <main>
        <Hero />
        <BusinessStrip />
        <BusinessChallenges />
        <ScaleFramework />
        <Services>
          <TransformationProcess />
        </Services>
        <Founder />
        <EnquiryForm />
      </main>
      <Footer />
    </div>
  );
}
