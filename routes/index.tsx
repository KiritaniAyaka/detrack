import { define } from "../utils.ts";
import { cleanURL } from "@/cleaner/index.ts";
import URLInput from "@/islands/URLInput.tsx";
import Button from "../components/button.tsx";
import RightArrow from "../components/icons/right-arrow.tsx";
import CheckCircle from "../components/icons/check-circle.tsx";
import { URLCleanerError } from "../cleaner/error.ts";

export const handler = define.handlers({
  GET: (ctx) => {
    return ctx.render(<Home />);
  },
  POST: async (ctx) => {
    const req = ctx.req;

    try {
      const formData = await req.formData();
      const url = formData.get("url")?.toString();
      const action = formData.get("action")?.toString();

      if (!url) {
        console.error("No URL provided");
        return ctx.render(<Home />);
      }

      const cleanedUrl = await cleanURL(url);

      if (action === "clean") {
        // Clean URL
        return Response.redirect(
          new URL(`/preview?result=${encodeURIComponent(cleanedUrl)}`, req.url),
        );
      }
      // Directly redirect to the cleaned URL
      return new Response(null, {
        status: 302,
        headers: {
          Location: cleanedUrl,
        },
      });
    } catch (error) {
      if (error instanceof URLCleanerError) {
        console.error(error.message);
      } else {
        console.error("An unknown error occurred", error);
      }
      return ctx.render(<Home />);
    }
  },
});

export default function Home() {
  return (
    <>
      <div class="min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex items-center relative">
        <div class="max-w-[600px] w-full mx-auto">
          <div>
            <h1 class="text-4xl font-bold text-gray-900 mb-2">Detrack</h1>
            <p class="text-gray-600 mb-8">
              Remove tracking parameters from your URLs
            </p>
          </div>
          <div>
            <form method="POST" action="/">
              <URLInput />
              <div class="flex gap-4 mt-4">
                <Button
                  type="submit"
                  name="action"
                  value="goto"
                  className="focus:ring-blue-400/50 w-full"
                  color="59 130 246"
                >
                  <RightArrow />
                  Goto
                </Button>
                <Button
                  type="submit"
                  name="action"
                  value="clean"
                  className="focus:ring-emerald-400/50 w-full"
                  color="16 185 129"
                >
                  <CheckCircle />
                  Clean
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
