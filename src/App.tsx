
import { toast } from "sonner";


function App() {

  return (
    <main className="page-container">
      <h1 className="text-3xl font-bold underline text-white bg-panel-blue">Hello world!</h1>
      <button
        onClick={() => {
          toast.success("This is a success message!");
        }}
      >
        Show Toast
      </button>
    </main>
  );
}

export default App;
