import { InlineScript } from "@/components/system/InlineScript";
import { Motion } from "@/components/home/Motion";
import { noscriptCss } from "@/components/home/noscript";
import { Opening, TopBar } from "@/components/home/Opening";
import { Agents, Ask, Client, Records, Saved, Summary } from "@/components/home/Work";
import { ProjectList } from "@/components/home/ProjectList";
import { Hiroshima, Path } from "@/components/home/Path";
import { Cricket, Machines, WithPavan } from "@/components/home/Projects";
import { Contact } from "@/components/home/Contact";
import "./home.css";

// Before first paint: show the loading state only when the film will play.
// If the scripts never arrive, fall back to the readable page after 15 seconds.
const bootGate = `(function(){var d=document.documentElement;if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;if(!location.hash||location.hash=="#top"){d.classList.add("boot");setTimeout(function(){if(!window.filmTest)d.classList.remove("boot")},15000)}})();`;

export default function Home() {
  return (
    <>
      <InlineScript html={bootGate} />
      <noscript>
        <style>{noscriptCss}</style>
      </noscript>
      <TopBar />
      <main>
        <Opening />
        <Summary />
        <ProjectList />
        <Agents />
        <Saved />
        <Ask />
        <Records />
        <Client />
        <Hiroshima />
        <Path />
        <Cricket />
        <WithPavan />
        <Machines />
        <Contact />
      </main>
      <Motion />
    </>
  );
}
