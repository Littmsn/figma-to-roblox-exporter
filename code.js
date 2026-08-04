figma.showUI(__html__, { width: 320, height: 240 });

figma.ui.onmessage = msg => {
  if (msg.type === 'export-rbxmx') {
    const selection = figma.currentPage.selection;
    if (selection.length === 0) {
      figma.ui.postMessage({ type: 'error', message: 'Please select at least one layer in Figma.' });
      return;
    }

    let itemsXml = "";
    selection.forEach((node, index) => {
      itemsXml += generateNodeXml(node, index);
    });

    const fullXml = `<?xml version="1.0" encoding="utf-8"?>
<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">
${itemsXml}</roblox>`;

    const safeFileName = selection[0].name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    figma.ui.postMessage({ 
      type: 'download-rbxmx', 
      xmlData: fullXml, 
      fileName: `${safeFileName}.rbxmx` 
    });
  }
};

function generateNodeXml(node, id) {
  const posX = Math.round(node.x);
  const posY = Math.round(node.y);
  const width = Math.round(node.width);
  const height = Math.round(node.height);
  const referent = "RBX" + id;

  if (node.type === "FRAME" || node.type === "RECTANGLE") {
    let r = 1, g = 1, b = 1;
    if (node.fills && node.fills.length > 0 && node.fills[0].type === "SOLID") {
      r = node.fills[0].color.r;
      g = node.fills[0].color.g;
      b = node.fills[0].color.b;
    }

    return `\t<Item class="Frame" referent="${referent}">
\t\t<Properties>
\t\t\t<string name="Name">${escapeXml(node.name)}</string>
\t\t\t<UDim2 name="Size">
\t\t\t\t<XS>0</XS><XO>${width}</XO>
\t\t\t\t<YS>0</YS><YO>${height}</YO>
\t\t\t</UDim2>
\t\t\t<UDim2 name="Position">
\t\t\t\t<XS>0</XS><XO>${posX}</XO>
\t\t\t\t<YS>0</YS><YO>${posY}</YO>
\t\t\t</UDim2>
\t\t\t<Color3 name="BackgroundColor3">
\t\t\t\t<R>${r}</R><G>${g}</G><B>${b}</B>
\t\t\t</Color3>
\t\t\t<bool name="ClipsDescendants">true</bool>
\t\t</Properties>
\t</Item>\n`;
  } else if (node.type === "TEXT") {
    return `\t<Item class="TextLabel" referent="${referent}">
\t\t<Properties>
\t\t\t<string name="Name">${escapeXml(node.name)}</string>
\t\t\t<string name="Text">${escapeXml(node.characters)}</string>
\t\t\t<UDim2 name="Size">
\t\t\t\t<XS>0</XS><XO>${width}</XO>
\t\t\t\t<YS>0</YS><YO>${height}</YO>
\t\t\t</UDim2>
\t\t\t<UDim2 name="Position">
\t\t\t\t<XS>0</XS><XO>${posX}</XO>
\t\t\t\t<YS>0</YS><YO>${posY}</YO>
\t\t\t</UDim2>
\t\t\t<float name="BackgroundTransparency">1</float>
\t\t\t<token name="TextXAlignment">0</token>
\t\t</Properties>
\t</Item>\n`;
  }
  return "";
}

function escapeXml(str) {
  return str.replace(/[<>&'"]/g, c => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
}
