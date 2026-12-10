import React, { useEffect, useRef, useState } from 'react'

import { Box, Paper, Popper } from '@mui/material'

import { type ParsedUrlParams, parseUrlParams } from 'utils/urlParams'

/** extra class put on every JSON string value, marks it as a hover candidate */
export const jsonStringValueClass = 'json-string-value'
/** put on the hovered URL while its params popper is open */
const anchorClass = 'url-params-anchor'

const OPEN_DELAY = 250
const CLOSE_DELAY = 200

const baseColor = '#999999'
const keyColor = '#cb4b16'
const valueColor = '#268bd2'

type HoveredUrl = { anchor: HTMLElement; parsed: ParsedUrlParams }

/**
 * Shows the decoded query params of any URL string in the JSON response
 * when the mouse rests on it. The JSON view offers no custom renderers,
 * so the handlers watch its string values by event delegation instead.
 * Spread `handlers` on the element around the JSON view and render
 * `popper` outside it: React bubbles events through portals, and the
 * popper's own mouse events must not reach `handlers`.
 */
const useUrlParamsHover = (resetKey: unknown) => {
  const [hovered, setHovered] = useState<HoveredUrl | null>(null)
  const openTimer = useRef<ReturnType<typeof setTimeout>>()
  const closeTimer = useRef<ReturnType<typeof setTimeout>>()

  const cancelOpen = () => {
    clearTimeout(openTimer.current)
    openTimer.current = undefined
  }

  const cancelClose = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = undefined
  }

  const scheduleClose = () => {
    cancelOpen()
    // keep the pending close: moving across the JSON must not postpone it
    if (closeTimer.current) return
    closeTimer.current = setTimeout(() => {
      closeTimer.current = undefined
      setHovered(null)
    }, CLOSE_DELAY)
  }

  const onMouseOver = (event: React.MouseEvent) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      `.${jsonStringValueClass}`
    )
    if (target && target === hovered?.anchor) {
      cancelClose()
      return
    }

    const parsed = target ? parseUrlParams(target.textContent || '') : null
    if (!target || !parsed) {
      if (hovered) scheduleClose()
      else cancelOpen()
      return
    }

    cancelOpen()
    // another popper is already open: switch to this URL right away
    openTimer.current = setTimeout(
      () => {
        openTimer.current = undefined
        cancelClose()
        setHovered({ anchor: target, parsed })
      },
      hovered ? 0 : OPEN_DELAY
    )
  }

  const onMouseLeave = () => {
    if (hovered) scheduleClose()
    else cancelOpen()
  }

  // a new response re-renders the JSON under the popper, so drop it
  useEffect(() => {
    cancelOpen()
    cancelClose()
    setHovered(null)
  }, [resetKey])

  useEffect(() => {
    if (!hovered) return undefined
    const { anchor } = hovered
    anchor.classList.add(anchorClass)
    return () => anchor.classList.remove(anchorClass)
  }, [hovered])

  useEffect(
    () => () => {
      clearTimeout(openTimer.current)
      clearTimeout(closeTimer.current)
    },
    []
  )

  const popper = (
    <Popper
      open={Boolean(hovered)}
      anchorEl={hovered?.anchor}
      placement="left-start"
      sx={{ zIndex: 'tooltip' }}
      modifiers={[{ name: 'offset', options: { offset: [0, 12] } }]}
    >
      {hovered && (
        <Paper
          elevation={8}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          sx={{
            p: 1.25,
            maxWidth: 480,
            maxHeight: '60vh',
            overflow: 'auto',
            scrollbarWidth: 'thin',
            fontSize: '12px',
            lineHeight: '18px',
            fontFamily: 'ui-monospace, Menlo, Consolas, monospace'
          }}
        >
          <Box sx={{ color: baseColor, mb: 0.75, wordBreak: 'break-all' }}>
            {hovered.parsed.base}
          </Box>
          <Box
            component="table"
            sx={{
              borderCollapse: 'collapse',
              '& td': { verticalAlign: 'top', py: 0.25 },
              '& tr + tr td': { borderTop: '1px solid #eee' }
            }}
          >
            <tbody>
              {hovered.parsed.params.map(([key, values]) => (
                <tr key={key}>
                  <Box
                    component="td"
                    sx={{ color: keyColor, pr: 2, whiteSpace: 'nowrap' }}
                  >
                    {key}
                  </Box>
                  <Box
                    component="td"
                    sx={{ color: valueColor, wordBreak: 'break-all' }}
                  >
                    {values.map((value, index) => (
                      <div key={index}>
                        {value === '' ? (
                          <Box component="span" sx={{ color: baseColor }}>
                            (empty)
                          </Box>
                        ) : (
                          value
                        )}
                      </div>
                    ))}
                  </Box>
                </tr>
              ))}
            </tbody>
          </Box>
        </Paper>
      )}
    </Popper>
  )

  return { handlers: { onMouseOver, onMouseLeave }, popper }
}

export default useUrlParamsHover
