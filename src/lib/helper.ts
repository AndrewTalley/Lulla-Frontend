// Helper function to strip all markdown formatting
function stripMarkdown(text: string): string {
  if (!text) return ''
  
  return text
    // Remove bold formatting
    .replace(/\*\*(.*?)\*\*/g, '$1')
    // Remove italic formatting
    .replace(/\*(.*?)\*/g, '$1')
    // Remove code formatting
    .replace(/`(.*?)`/g, '$1')
    // Remove strikethrough
    .replace(/~~(.*?)~~/g, '$1')
    // Remove markdown headers
    .replace(/^#+\s*/gm, '')
    // Remove markdown links but keep text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove markdown images but keep alt text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Clean up extra whitespace
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseSchedule(markdown: string) {
  if (!markdown) return { title: 'Sleep Schedule', sections: [] }
  
  const lines = markdown.split('\n').filter(line => line.trim())
  const sections: Array<{
    heading: string
    time: string
    body: string[]
  }> = []
  
  let currentSection: any = null
  let title = 'Sleep Schedule'
  
  for (const line of lines) {
    const trimmedLine = line.trim()
    
    // Extract title from the first line or from markdown headers
    if (!title || title === 'Sleep Schedule') {
      if (trimmedLine.startsWith('# ')) {
        title = stripMarkdown(trimmedLine)
        continue
      } else if (trimmedLine.startsWith('## ')) {
        title = stripMarkdown(trimmedLine)
        continue
      } else if (trimmedLine.includes('Sleep Schedule') && !trimmedLine.startsWith('-') && !trimmedLine.startsWith('#')) {
        title = stripMarkdown(trimmedLine)
        continue
      }
    }
    
    // Look for section headers (## or ### or bold text that might be times)
    if (trimmedLine.startsWith('## ') || trimmedLine.startsWith('### ')) {
      if (currentSection) {
        sections.push(currentSection)
      }
      
      const heading = stripMarkdown(trimmedLine)
      currentSection = {
        heading: heading,
        time: '',
        body: []
      }
    } 
    // Look for time patterns (like "07:00 PM - 08:00 PM" or bold time ranges)
    else if (
      (trimmedLine.includes('AM') || trimmedLine.includes('PM')) ||
      (trimmedLine.includes(':') && (trimmedLine.includes('-') || trimmedLine.includes('to'))) ||
      (trimmedLine.startsWith('**') && trimmedLine.includes('**'))
    ) {
      if (currentSection) {
        currentSection.time = stripMarkdown(trimmedLine)
      } else {
        // If no current section, create one for this time
        currentSection = {
          heading: 'Daily Schedule',
          time: stripMarkdown(trimmedLine),
          body: []
        }
      }
    } 
    // Look for bullet points
    else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
      if (currentSection) {
        currentSection.body.push(stripMarkdown(trimmedLine))
      } else {
        // If no current section, create a default one
        currentSection = {
          heading: 'Daily Activities',
          time: '',
          body: [stripMarkdown(trimmedLine)]
        }
      }
    }
    // Look for numbered lists
    else if (/^\d+\.\s/.test(trimmedLine)) {
      if (currentSection) {
        currentSection.body.push(stripMarkdown(trimmedLine))
      }
    }
    // Look for plain text that might be activities (but skip markdown headers)
    else if (
      trimmedLine.length > 10 && 
      !trimmedLine.startsWith('#') && 
      !trimmedLine.startsWith('**') &&
      !trimmedLine.startsWith('##')
    ) {
      if (currentSection && currentSection.body.length === 0) {
        // If this is the first content line and looks like an activity, add it
        currentSection.body.push(stripMarkdown(trimmedLine))
      }
    }
  }
  
  if (currentSection) {
    sections.push(currentSection)
  }
  
  // If we still have no sections but have content, create a default section
  if (sections.length === 0 && lines.length > 0) {
    const contentLines = lines.filter(line => {
      const trimmed = line.trim()
      return trimmed && 
        !trimmed.startsWith('#') && 
        !trimmed.startsWith('**') &&
        !trimmed.startsWith('##') &&
        trimmed.length > 5
    })
    
    if (contentLines.length > 0) {
      sections.push({
        heading: 'Daily Schedule',
        time: '',
        body: contentLines.map(line => stripMarkdown(line))
      })
    }
  }
  
  // Clean up the title - remove any remaining markdown formatting
  title = stripMarkdown(title)
  
  return {
    title: title,
    sections: sections
  }
}
