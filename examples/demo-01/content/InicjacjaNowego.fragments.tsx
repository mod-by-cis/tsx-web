import { Section, type SectionProps } from "@cis/tsx-web/elements/section";
import { P } from "@cis/tsx-web/elements/p";
import { tec, tecs } from "@cis/tsx-web/pipes/tec";

export type XXXProps = Pick<SectionProps, "collapsed" | "prefix" | "title" | "titleLevel">;

const InicjacjaNowegoZJSR = ( { collapsed, prefix, title, titleLevel }: XXXProps ) => (
	<Section
		prefix={prefix}
		title={title}
		titleLevel={titleLevel}
		collapsed={collapsed}
		collapsible
		hrefDisable
	>
		{tec( "bash" )`deno run -A --min-dep-age=0 jsr:@cis/tsx-web@0.1.3-beta.1 init demo-01`}
		<dl>
			<dt>{tec`deno run -A`}</dt>
			<dd>Polecenie uruchomienia czegoś przez deno</dd>
			<dt>{tec`--min-dep-age=0`}</dt>
			<dd>To pozwala na użycie świeżego wydania, młodszego niż doba.</dd>
			<dt>{tec`jsr:@cis/tsx-web@0.1.3-beta.1`}</dt>
			<dd>Przy pomocy tej wersji utworzono</dd>
			<dt>{tec`init demo-01`}</dt>
			<dd>Polecenie utworzenia i nazwa</dd>
		</dl>
		<P>
			Aby świeża wersja działała są też niezbędne zmiany po jej utworzeniu, na górę pliku {tec`deno.jsonc`}
			lub {tec`deno.json`} trzeba dodać, zdjęcie ograniczenia dla świerzych wydań.
			{tecs( "json" )`{
	"minimumDependencyAge": {
		"age": "PT24H",
		"exclude": [
			"jsr:@cis/tsx-web"
		]
	},
    `}
		</P>
	</Section>
);

const InicjacjaNowegoZDysku = ( { collapsed, prefix, title, titleLevel }: XXXProps ) => (
	<Section
		prefix={prefix}
		title={title}
		titleLevel={titleLevel}
		collapsible={collapsed}
		collapsed
		hrefDisable
	>
		{tec( "bash" )` deno run -A ../mod.ts init demo-01`}
		<dl>
			<dt>{tec`deno run -A`}</dt>
			<dd>Polecenie uruchomienia czegoś przez deno</dd>
			<dt>{tec`--min-dep-age=0`}</dt>
			<dd>To pozwala na użycie świeżego wydania, młodszego niż doba.</dd>
			<dt>{tec`../mod.ts`}</dt>
			<dd>Tu podajemy ścieżkę do pliku {tec`mod.ts`} w TSX-WEB</dd>
			<dt>{tec`init demo-01`}</dt>
			<dd>Polecenie utworzenia i nazwa</dd>
		</dl>
	</Section>
);

const InicjacjaNowego = () => (
	<Section
		prefix={`${0}."`}
		title="Inicjacja Nowego"
		titleLevel="h2"
	>
		<InicjacjaNowegoZJSR
			prefix={`${0}.${1}.`}
			title="..z wydania (jsr)"
			titleLevel="h3"
			collapsed
		/>
		<InicjacjaNowegoZDysku
			prefix={`${0}.${2}.`}
			title="..z dysku"
			titleLevel="h3"
			collapsed
		/>
	</Section>
);
export default InicjacjaNowego;
