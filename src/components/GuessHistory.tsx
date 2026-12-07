import type { GuessOutcome } from '../game/types'

interface GuessHistoryProps {
  outcomes: readonly GuessOutcome[]
  guesses: readonly string[]
}

function isRealGuess(outcome: GuessOutcome): boolean {
  return outcome !== 'skip' && outcome !== 'help'
}

export function GuessHistory({ outcomes, guesses }: GuessHistoryProps) {
  const attempts = outcomes.filter(isRealGuess)
  if (attempts.length === 0) {
    return null
  }
  return (
    <ul className="guess-history">
      {outcomes.map((outcome, index) =>
        !isRealGuess(outcome) ? null : (
          <li key={index} data-outcome={outcome}>
            {guesses[index]}
          </li>
        ),
      )}
    </ul>
  )
}
