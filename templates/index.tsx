import { RoutesGuide } from "@cis/tsx-web/guidebar";
import { Title } from "@cis/tsx-web/title";

/** Miejsce strony w nawigacji (guidebar). */
export const guide = RoutesGuide( { pos: "A", name: "Start" } );

export default function WebPage() {
	return (
		<main class="page">
			<Title level="h1">Strona działa</Title>
			<p>
				To jest plik <code>site/routes/index.tsx</code>. Nowy folder z plikiem <code>index.tsx</code> to nowa strona.
			</p>
		</main>
	);
}
