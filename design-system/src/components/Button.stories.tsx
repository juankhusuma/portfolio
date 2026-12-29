import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";

const meta = { title: "Components/Button", component: Button, args: { children: "See my work" } } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Solid: Story = {};
export const Text: Story = { args: { variant: "text", children: "All articles" } };
export const WithIcon: Story = { args: { icon: "mail", children: "Email me" } };
export const IconOnly: Story = { args: { variant: "text", icon: "github", iconOnly: true, children: "Github" } };
export const Disabled: Story = { args: { disabled: true } };
