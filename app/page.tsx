import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { OneIdea } from "@/components/sections/OneIdea";
import { Process } from "@/components/sections/Process";
import { Services } from "@/components/sections/Services";
import { Technology } from "@/components/sections/Technology";
import { Work } from "@/components/sections/Work";

export default function Home() {
  return <><Hero /><Services /><Work /><OneIdea /><Process /><Technology /><About /><Contact /></>;
}
