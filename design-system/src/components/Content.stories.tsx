import type { Meta, StoryObj } from "@storybook/react-vite";
import { experiences, name, nav, post, skills, social, workList } from "../stories/content";
import { Explore } from "./Explore";
import { Footer } from "./Footer";
import { NavBar } from "./NavBar";
import { Pagination } from "./Pagination";
import { PostLead, PostRow } from "./PostRow";
import { Timeline } from "./Timeline";
import { WorkCard } from "./WorkCard";
import { WorkIndex, WorkPreview } from "./WorkIndex";

const meta = { title: "Components/Content", tags: ["!autodocs"] } satisfies Meta;
export default meta;
type Story = StoryObj;
const full = { parameters: { layout: "fullscreen" } };

export const Navigation: Story = { ...full, render: () => <NavBar name={name} sign="{ j }" items={nav} current="/works" /> };
export const Work: Story = { render: () => <div style={{ maxWidth: 640 }}><WorkCard work={workList[0]} /></div> };
export const Index: Story = { render: () => <WorkIndex works={workList}><WorkPreview works={workList} /></WorkIndex> };
export const ArticleRows: Story = { render: () => <PostRow post={post} /> };
export const ArticleLead: Story = { render: () => <PostLead post={post} /> };
export const ExplorePanel: Story = { ...full, render: () => <Explore title="What I bring to the table as a Software Engineer" items={skills} /> };
export const ExperienceTimeline: Story = { render: () => <Timeline items={experiences} /> };
export const Pages: Story = { render: () => <Pagination page={2} total={4} hrefFor={(n) => `#page-${n}`} /> };
export const SiteFooter: Story = { ...full, render: () => <Footer owner={name} social={social}><strong>Let's build something amazing together.</strong></Footer> };
