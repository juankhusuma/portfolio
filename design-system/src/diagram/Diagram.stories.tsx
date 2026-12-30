import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, useEffect, useRef } from "react";
import { Diagram } from "./Diagram";
import { mountDiagram } from "./player";

/** Edit the Mermaid source in the Controls panel. */
function Live(props: ComponentProps<typeof Diagram>) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => mountDiagram(ref.current!.querySelector<HTMLElement>("[data-diagram]")!), [props.code]);
	// A new source is a new drawing, so React starts it over.
	return <div ref={ref} key={props.code}><Diagram {...props} /></div>;
}

const meta = { title: "Diagrams", component: Diagram, args: { controls: true }, render: (args) => <Live {...args} /> } satisfies Meta<typeof Diagram>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Flowchart: Story = {
	args: {
		title: "A request that may be served from cache",
		code: `flowchart LR
  user([Request]) --> cache{Cached?}
  %% tip: Every request asks the cache first.
  cache -->|no| db[(Database)]
  %% tip: A miss goes to the database.
  cache -->|yes| reply([Reply])
  db --> reply
  %% tip: The answer goes back to the reader.
  db -.->|store| cache
  %% tip: And into the cache, for the next request.
  %% step user->cache: Every request asks the cache first.
  %% step cache->db: A miss goes to the database.
  %% step db->cache: The answer is kept for next time.
  %% step db->reply: And goes back to the reader.
  %% step user->cache: The same request, a second time.
  %% step cache->reply: Now the cache can answer alone.`,
	},
};

export const Sequence: Story = {
	args: {
		title: "Signing in with a token",
		code: `sequenceDiagram
  participant app as App
  participant api as API
  participant db as Database
  app->>api: email, password
  %% tip: The app sends what the person typed.
  api->>db: find user
  %% tip: The API looks the account up.
  db-->>api: password hash
  %% tip: Only the hash is stored, so only the hash comes back.
  api->>api: compare
  %% tip: The API hashes the input and compares the two.
  api-->>app: token
  %% tip: They match. The app keeps the token.`,
	},
};

export const State: Story = {
	args: {
		title: "The life of an order",
		code: `stateDiagram-v2
  direction LR
  [*] --> Pending: create
  %% tip: A new order waits for payment.
  Pending --> Paid: pay
  %% tip: Payment moves it on.
  Paid --> Pending: refund
  %% tip: A refund brings it back.
  Paid --> [*]: ship
  %% tip: Shipping ends the story.`,
	},
};
