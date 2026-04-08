# How to Deploy Your Website to Hostinger

Your website is built and ready to go live! Follow these steps to deploy it to your Hostinger account.

## 1. Prepare Your Files
All your website files are located in:
`C:\Users\Samantha Cunningham\OneDrive\Desktop\waypoint-site`

You should have:
- `index.html` (Main file)
- `style.css` (Design)
- `script.js` (Interactivity)
- `robots.txt` & `sitemap.xml` (SEO)
- `assets/` (Folder with images)

## 2. Zip the Files
1.  Go to your desktop folder `waypoint-site`.
2.  Select **all files** inside this folder (Ctrl+A).
3.  Right-click -> **Compress to ZIP file**.
4.  Name it `website_files.zip`.

## 3. Upload to Hostinger
1.  Log in to your [Hostinger Dashboard](https://hpanel.hostinger.com/).
2.  Go to **Websites** and click **Manage** next to your domain.
3.  On the sidebar, find **File Manager**.
4.  Open the `public_html` folder. (Delete any default `default.php` files if present).
5.  Click the **Upload** icon (up arrow) in the top-right.
6.  Select your `website_files.zip`.
7.  Once uploaded, right-click the zip file and select **Extract**.
8.  Choose `.` (current directory) as the destination.

## 4. Verify
1.  Visit your domain name in a browser (e.g., `waypointstrategy.com`).
2.  Your site should be live!
3.  Test the navigation, buttons, and photos.

## 5. Important Notes
- **Payments**: Remember to update the links in the Payment Modal (`index.html`) with your actual Stripe/PayPal/Venmo links.
- **Forms**: The contact form is currently a frontend interface. To make it email you, you can use a service like [Formspree](https://formspree.io/) or Hostinger's email tools.

**Need help?**
If you have your Hostinger FTP credentials, I can write a script to upload it for you!
