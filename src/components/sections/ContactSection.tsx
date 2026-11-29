"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Send,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

const CONTACT_HEADING = "Let's build intelligent experiences.";
const CONTACT_HEADING_WORDS = CONTACT_HEADING.split(" ");

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * Contact section with one-click email copy, direct social links,
 * and an accessible, forgiving inquiry form.
 */
export function ContactSection() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;

    const words = gsap.utils.toArray<HTMLElement>(
      "[data-contact-word]",
      heading,
    );
    if (words.length === 0) return;

    if (prefersReducedMotion) {
      gsap.set(words, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: heading,
            start: "top 92%",
            end: "top 64%",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        },
      );
    }, headingRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = "Please enter your name.";
    }
    if (!email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message =
        "Please include a short message (at least 10 characters).";
    }
    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    // Simulated async submission for static portfolio showcase
    await new Promise((resolve) => window.setTimeout(resolve, 750));

    setSubmitting(false);
    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <section
      id="contact"
      className="relative bg-[var(--bg-canvas)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)]">
                05 / Contact
              </p>
            </Reveal>

            <h2
              ref={headingRef}
              aria-label={CONTACT_HEADING}
              className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
            >
              {CONTACT_HEADING_WORDS.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  <span
                    data-contact-word
                    aria-hidden="true"
                    className="inline-block will-change-transform"
                  >
                    {word}
                  </span>
                  {index < CONTACT_HEADING_WORDS.length - 1 ? " " : null}
                </Fragment>
              ))}
            </h2>

            <Reveal delay={0.18}>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Open to
                AI automation builds, integrating AI into web applications,
                full-stack web projects, and UI design collaborations.
              </p>

              <div className="mt-8 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
                  <Mail
                    className="h-4 w-4 text-[var(--accent-highlight)]"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs uppercase tracking-wider">
                    Direct Email
                  </span>
                </div>
                <p className="mt-2 font-mono text-sm font-medium break-all text-[var(--text-primary)] sm:text-base">
                  {PROFILE.email}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleCopyEmail}
                  >
                    {copied ? (
                      <>
                        <Check
                          className="h-4 w-4 text-[var(--status-success)]"
                          aria-hidden="true"
                        />
                        <span>Copied Email</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </Button>

                  <span
                    aria-live="polite"
                    className="font-mono text-xs text-[var(--status-success)]"
                  >
                    {copied ? `Copied ${PROFILE.email}` : ""}
                  </span>
                </div>

                <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                  <p className="mb-2.5 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    Socials
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {PROFILE.socials.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-highlight)] hover:text-[var(--text-primary)]"
                      >
                        <span>{social.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)] sm:p-8">
              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-start gap-4 py-6"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-highlight-soft)] text-[var(--accent-highlight)]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-2xl font-bold text-[var(--text-primary)]">
                    Message received!
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    Thanks for reaching out to {PROFILE.name}. This preview
                    portfolio simulates submission cleanly—feel free to send
                    another inquiry or copy the email directly.
                  </p>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setSubmitted(false)}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-5"
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block text-sm font-medium text-[var(--text-primary)]"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value);
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "contact-name-error" : undefined
                      }
                      placeholder="Alex Rivera"
                      className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-highlight)] focus:outline-none"
                    />
                    {errors.name ? (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
                      >
                        {errors.name}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-sm font-medium text-[var(--text-primary)]"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                      placeholder="alex@company.com"
                      className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-highlight)] focus:outline-none"
                    />
                    {errors.email ? (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
                      >
                        {errors.email}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-sm font-medium text-[var(--text-primary)]"
                    >
                      Project Details
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      value={message}
                      onChange={(event) => {
                        setMessage(event.target.value);
                        if (errors.message) {
                          setErrors((prev) => ({
                            ...prev,
                            message: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? "contact-message-error" : undefined
                      }
                      placeholder="Tell me about the AI workflow, website, or UI design you want to build..."
                      className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-highlight)] focus:outline-none"
                    />
                    {errors.message ? (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
                      >
                        {errors.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="pt-1">
                    <Button
                      type="submit"
                      variant="accent"
                      size="lg"
                      loading={submitting}
                      className="w-full sm:w-auto"
                    >
                      <span>{submitting ? "Sending..." : "Send Inquiry"}</span>
                      {!submitting ? (
                        <Send className="h-4 w-4" aria-hidden="true" />
                      ) : null}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
