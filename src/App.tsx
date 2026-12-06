import BundleBuilder from "./components/BundleBuilder/BundleBuilder";
import { BundleProvider } from "./context/BundleContext";

function App() {
  return (
    <BundleProvider>
      <main className="page-container">
        <BundleBuilder />
      </main>
    </BundleProvider>
  );
}

export default App;
