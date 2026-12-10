import React from 'react';
import {Phone} from 'lucide-react';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <h4>Gadget Hub</h4>
          <p>Магазин надежных гаджетов</p>
          <div className="footer-copy">
            © 2024 ООО “Гаджет Хаб”. Все права защищены
          </div>
        </div>

        <div className="footer-phone">
          <Phone size={20} />
          <span>8 (800) 678-34-24</span>
        </div>

        <div className="footer-socials">
          <a
            href="https://vk.com"
            target="_blank"
            rel="noreferrer"
            className="social-link"
            title="ВКонтакте"
          >
            <img
              src="/images/social icons/vk.png"
              alt="VK"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </a>
          <a
            href="https://t.me"
            target="_blank"
            rel="noreferrer"
            className="social-link"
            title="Telegram"
          >
            <img
              src="/images/social icons/telegram.png"
              alt="Telegram"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </a>
          <a
            href="https://whatsapp.com"
            target="_blank"
            rel="noreferrer"
            className="social-link"
            title="WhatsApp"
          >
            <img
              src="/images/social icons/whatsapp.png"
              alt="WhatsApp"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
