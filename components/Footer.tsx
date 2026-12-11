export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white mt-20">

      <div className="max-w-7xl mx-auto p-10">

        <div className="grid md:grid-cols-4 gap-8">

          <div>
            <h3 className="font-bold mb-3">
              DomoShop
            </h3>

            <p>
              Your one stop ecommerce store.
            </p>
          </div>

          <div>
            <h3 className="font-bold mb-3">
              Company
            </h3>

            <p>About</p>
            <p>Careers</p>
            <p>Contact</p>
          </div>

          <div>
            <h3 className="font-bold mb-3">
              Help
            </h3>

            <p>Support</p>
            <p>Returns</p>
            <p>FAQ</p>
          </div>

          <div>
            <h3 className="font-bold mb-3">
              Follow Us
            </h3>

            <p>Facebook</p>
            <p>Instagram</p>
            <p>X</p>
          </div>

        </div>

      </div>

    </footer>
  );
}