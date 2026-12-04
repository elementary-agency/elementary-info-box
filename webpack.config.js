const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const path = require('path');

module.exports = {
    ...defaultConfig,
    entry: {
        'info-box-grid/index': path.resolve(
            process.cwd(),
            'src/info-box-grid/index.js'
        ),
        'info-box-grid/view': path.resolve(
            process.cwd(),
            'src/info-box-grid/view.js'
        ),
        'info-box-item/index': path.resolve(
            process.cwd(),
            'src/info-box-item/index.js'
        ),
    },
};