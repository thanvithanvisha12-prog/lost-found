# Project memory

## Product intent & audience

- User is working in a Vite + React project and is asking about GitHub/Bolt integration and repository visibility; they appear less familiar with Git/GitHub workflows.

## Brand personality & voice

- Responses should be clear, reassuring, and include direct next-step guidance (e.g., links to Bolt support docs) for integration topics.

## Visual design & UX direction

- Stack inference: Tailwind CSS classes, React hooks, lucide-react icons, `@/` path alias structure with `src/` components directory.

## Decisions, constraints & rationale

- Project not currently connected to a GitHub repository as of this turn.
- Bolt-created GitHub repositories default to private; user must manually switch visibility to Public in GitHub settings (documented at support.bolt.new/integrations/git).

## Open questions & assumptions

- Does the user intend to publish this project publicly on GitHub, or were they only checking status?
- Whether the user will connect the Bolt project to GitHub this session.