"use client"

import Footer from 'rc-footer';
import { CustomerServiceFilled, InstagramOutlined, MailOutlined, TikTokOutlined, WhatsAppOutlined, XOutlined, YoutubeOutlined } from "@ant-design/icons";
import 'rc-footer/assets/index.css';

export default function FooterComponent() {
    return (
        <Footer
            className="mt-32"
            columns={[
                {
                    title: 'Kontak Kami',
                    items: [
                        {
                            icon: (
                                <WhatsAppOutlined />
                            ),
                            title: 'WhatsApp',
                            url: 'https://wa.me/6285186654526',
                            openExternal: true,
                            description: '+62 851-8665-4526'
                        },
                        {
                            title: 'cs@webkreatif.id',
                            url: 'mailto:cs@webkreatif.id',
                            openExternal: true,
                        }
                    ]
                },
                {
                    title: 'Sosial Media',
                    items: [
                        {
                            icon: (
                                <InstagramOutlined />
                            ),
                            title: 'Instagram',
                            url: 'https://instagram.com/webkreatif',
                            openExternal: true,
                            description: 'webkreatif'
                        },
                        {
                            icon: (
                                <TikTokOutlined />
                            ),
                            title: 'Tiktok',
                            url: 'https://www.tiktok.com/@webkreatif',
                            openExternal: true,
                            description: '@webkreatif'
                        },
                        {
                            icon: (
                                <YoutubeOutlined />
                            ),
                            title: 'Youtube',
                            url: 'https://www.youtube.com/@webkreatif',
                            openExternal: true,
                            description: '@webkreatif'
                        },
                        {
                            icon: (
                                <XOutlined />
                            ),
                            title: 'X',
                            url: 'https://x.com/webkreatifdotid',
                            openExternal: true,
                            description: 'webkreatifdotid'
                        }
                    ]
                },
                {
                    title: 'Layanan',
                    items: [
                        {
                            title: "Hosting",
                            url: "/hosting"
                        }
                    ]
                },
                {
                    title: 'Legal',
                    items: [
                        {
                            title: 'Kebijakan Privasi',
                            url: '/privacy-policy'
                        },
                        {
                            title: 'Syarat dan Ketentuan',
                            url: '/tos'
                        }
                    ]
                }
            ]}
            bottom={`Copyright © ${new Date().getFullYear()} WebKreatif`}
        />
    )
}