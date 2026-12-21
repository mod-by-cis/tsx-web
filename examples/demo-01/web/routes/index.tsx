import { RoutesGuide } from "@cis/tsx-web/routes/guidebar";
import { Title } from "@cis/tsx-web/routes/bindtitle";
import InicjacjaNowego from "@/content/InicjacjaNowego.fragments.tsx";

/** Miejsce strony w nawigacji (guidebar). */
export const guide = RoutesGuide( { pos: "A", name: "Start" } );

export default function WebPage() {
	return (
		<main class="page">
			<Title level="h1">Strona działa</Title>
			<p>
				To jest plik <code>web/routes/index.tsx</code>. Nowy folder z plikiem <code>index.tsx</code> to nowa strona.
			</p>
			<InicjacjaNowego />
		</main>
	);
}
