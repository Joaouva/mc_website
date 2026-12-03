import { getPortfolioData } from '@/lib/portfolio';
import ContactForm from './ContactForm';

export default async function ContactPage() {
  const { contact } = await getPortfolioData();
  return <ContactForm contact={contact} />;
}
