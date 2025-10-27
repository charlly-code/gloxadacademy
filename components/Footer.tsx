"use client";
import Link from "next/link";
import { useSiteContent } from '@/lib/useSiteContent';

export default function Footer() {
    const { content } = useSiteContent();
    return (
        <>
        <footer className="w-full border-t border-t-[#DCDCDC] bg-white py-6">
            <div className="w-full max-w-6xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

                {/* Column 1 - Logo & Socials */}
                <div className="md:col-span-3 text-gray-800">
                    <div className="mb-2">
                    <img src="/images/footer-logo.png" className="footer-logo" alt="Logo" />
                    </div>
                    <ul className="flex gap-x-4 list-none mt-2">
                    <li><Link href="#"><img src="/images/white-linkedin.png" alt="LinkedIn" /></Link></li>
                    <li><Link href="#"><img src="/images/white-twitter.png" alt="Twitter" /></Link></li>
                    <li><Link href="#"><img src="/images/white-instagram.png" alt="Instagram" /></Link></li>
                    <li><Link href="#"><img src="/images/white-facebook.png" alt="Facebook" /></Link></li>
                    </ul>
                </div>

                {/* Column 2 - Quick Links */}
                <div className="md:col-span-2 text-gray-600 text-sm">
                    <h6 className="footer-title font-semibold">Quick Links</h6>
                    <ul className="mt-2 space-y-1">
                    <li><Link href="#" className="list-item">Home</Link></li>
                    <li><Link href="#" className="list-item">Courses</Link></li>
                    <li><Link href="#" className="list-item">Free Courses</Link></li>
                    <li><Link href="#" className="list-item">Scholarships</Link></li>
                    </ul>
                </div>

                {/* Column 3 - Contact */}
                <div className="md:col-span-2 text-gray-600 text-sm">
                    <h6 className="footer-title font-semibold">Contact</h6>
                    <ul className="mt-2 space-y-1">
                    <li><Link href="#" className="list-item">Contact Us</Link></li>
                    <li><Link href="#" className="list-item">Help Center</Link></li>
                    </ul>
                </div>

                {/* Column 4 - Legal */}
                <div className="md:col-span-2 text-gray-600 text-sm">
                    <h6 className="footer-title font-semibold">Legal</h6>
                    <ul className="mt-2 space-y-1">
                    <li><Link href="#" className="list-item">Privacy Policy</Link></li>
                    <li><Link href="#" className="list-item">Terms of Service</Link></li>
                    </ul>
                </div>

                {/* Column 5 - Newsletter */}
                <div className="md:col-span-3 text-gray-600 text-sm">
                    <h6 className="footer-title font-semibold mb-2">Subscribe to our newsletter</h6>
                    <form className="flex flex-col sm:flex-row gap-2">
                    <div className="relative w-full sm:w-[300px]">
                        <input
                        type="email"
                        placeholder="Enter your email address"
                        className="footer-email-input w-full"
                        />
                        <div className="msg-icon-box absolute right-3">
                            <img src="/images/message-icon.png" className="msg-icon" alt="" />
                        </div>
                    </div>
                    <button type="submit" className="advert-btn">
                        Subscribe
                    </button>
                    </form>
                </div>

                </div>
                
                {/* Copyright Section */}
                <div className="border-t border-gray-200 mt-6 pt-6 text-center">
                    <p className="text-gray-500 text-sm">
                        {content.footer_copyright || '© 2024 Gloxad Academy. All rights reserved.'}
                    </p>
                    <p className="text-gray-400 text-xs mt-2">
                        {content.footer_description || 'Empowering learners worldwide with quality education and industry-recognized certifications.'}
                    </p>
                </div>
            </div>
        </footer>




        </>
        
    );

}
