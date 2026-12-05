import { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon(props: ImgHTMLAttributes<HTMLImageElement>) {
    return <img {...props} src="/cfvms-logo.png" alt="Fleet Vehicle Maintenance System" />;
}
