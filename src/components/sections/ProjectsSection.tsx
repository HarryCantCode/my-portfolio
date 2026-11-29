"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  FolderOpen,
  Github,
} from "lucide-react";
import {
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProjectPlaceholder } from "@/components/ui/ProjectPlaceholder";
import { ProjectModal } from "@/components/ui/ProjectModal";

gsap.registerPlugin(ScrollTrigger);

type FilterOption = "All" | ProjectCategory;

const FILTER_OPTIONS: FilterOption[] = [
  "All",
  "AI Engineering",
  "AI Automation",
  "Web & UI",
];

/**
 * Projects section featuring Motion category filters, sticky stacking scroll cards
 * powered by GSAP ScrollTrigger, internal placeholder parallax, and case-study modal.
 */
export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<FilterOption>("All");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const stackContainerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!dropdownOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return PROJECTS;
    return PROJECTS.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    const container = stackContainerRef.current;
    if (!container || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
      const visuals = gsap.utils.toArray<HTMLElement>("[data-card-visual]");

      cards.forEach((card, index) => {
        const nextCard = cards[index + 1];
        if (!nextCard) return;

        gsap.to(card, {
          scale: 0.94,
          opacity: 0.68,
          ease: "none",
          scrollTrigger: {
            trigger: nextCard,
            start: "top 82%",
            end: "top 22%",
            scrub: 0.45,
          },
        });
      });

      visuals.forEach((visual) => {
        gsap.fromTo(
          visual,
          { yPercent: 6 },
          {
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: visual,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.4,
            },
          },
        );
      });
    }, stackContainerRef);

    ScrollTrigger.refresh();

    return () => ctx.revert();
  }, [activeCategory, filteredProjects.length, prefersReducedMotion]);

  return (
    <section
      id="projects"
      className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)]">
              02 / Selected Work
            </p>
            <h2 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              Featured Coding Projects
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Filter by
              discipline or scroll through the stacked builds below.
            </p>
          </Reveal>

          {/* Filter Controls: Mobile Dropdown + Desktop Tabs */}
          <div className="relative z-30">
            {/* Mobile Dropdown (matches mobile navigation style) */}
            <div ref={dropdownRef} className="relative md:hidden">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                aria-label="Filter projects by category"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[var(--accent-highlight)]"
                  />
                  <span>{activeCategory}</span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 text-[var(--text-secondary)] transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>

              <AnimatePresence>
                {dropdownOpen ? (
                  <motion.ul
                    role="listbox"
                    aria-label="Project categories"
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: -8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion ? undefined : { opacity: 0, y: -6 }
                    }
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 top-[calc(100%+8px)] z-40 flex flex-col gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-elevated)]"
                  >
                    {FILTER_OPTIONS.map((option) => {
                      const isSelected = activeCategory === option;
                      return (
                        <li key={option} role="option" aria-selected={isSelected}>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveCategory(option);
                              setDropdownOpen(false);
                            }}
                            className={`flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-4 text-left text-base font-medium transition-colors ${
                              isSelected
                                ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                                : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {isSelected ? (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[var(--accent-highlight)]"
                              />
                            ) : null}
                            <span>{option}</span>
                          </button>
                        </li>
                      );
                    })}
                  </motion.ul>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Desktop Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="hidden flex-wrap gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 md:inline-flex"
            >
              {FILTER_OPTIONS.map((option) => {
                const isSelected = activeCategory === option;
                return (
                  <button
                    key={option}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(option)}
                    className={`relative min-h-[40px] cursor-pointer rounded-[var(--radius-sm)] px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                      isSelected
                        ? "text-[var(--text-inverse)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="activeProjectFilter"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-[var(--radius-sm)] bg-[var(--text-primary)]"
                      />
                    ) : null}
                    <span className="relative z-10">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Empty state safeguard */}
        {filteredProjects.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
            <FolderOpen
              className="mb-3 h-8 w-8 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <p className="text-base font-medium text-[var(--text-primary)]">
              No projects match this filter yet.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => setActiveCategory("All")}
            >
              Show all projects
            </Button>
          </div>
        ) : (
          <div ref={stackContainerRef} className="mt-12 space-y-8 sm:space-y-10">
            {filteredProjects.map((project, index) => (
              <article
                key={project.id}
                data-stack-card
                style={{
                  top: `${76 + index * 12}px`,
                  zIndex: index + 1,
                }}
                className="sticky rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-elevated)] transition-colors will-change-transform sm:p-8"
              >
                <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-8">
                  {/* Visual Preview */}
                  <div className="overflow-hidden rounded-[var(--radius-lg)] lg:col-span-6">
                    <div data-card-visual className="will-change-transform">
                      <ProjectPlaceholder
                        variant={project.placeholderVariant}
                        indexLabel={project.indexLabel}
                      />
                    </div>
                  </div>

                  {/* Project Copy */}
                  <div className="lg:col-span-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <Badge variant="accent">{project.category}</Badge>
                      <Badge variant="subtle">{project.year}</Badge>
                      <span className="ml-auto font-mono text-xs text-[var(--text-muted)]">
                        #{project.indexLabel}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                      {project.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {project.tagline}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                      {project.summary}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.techStack.map((tech) => (
                        <Badge key={tech} variant="default">
                          {tech}
                        </Badge>
                      ))}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => setSelectedProject(project)}
                      >
                        <span>Inspect Case Study</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Button>

                      <Button
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        variant="ghost"
                        size="md"
                        aria-label={`View ${project.title} source code on GitHub`}
                      >
                        <Github className="h-4 w-4" aria-hidden="true" />
                        <span>Repo</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
