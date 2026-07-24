function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white px-4 lg:px-6 py-3">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-1 text-xs text-gray-400">
        <span>&copy; {new Date().getFullYear()} PostComposer. All rights reserved.</span>
        <span>v0.1.0</span>
      </div>
    </footer>
  );
}

export default Footer;
