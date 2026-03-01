const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
    mode: "development",
    entry: {
        main: "./src/index.jsx",
        runtime: "./src/runtime.jsx"
    },
    output: {
        path: path.resolve(__dirname, "dist"),
        filename: "[name].bundle.js",
        clean: true
    },
    resolve: {
        extensions: [".js", ".jsx"],
        alias: {
            "@": path.resolve(__dirname, "src")
        }
    },
    module: {
        rules: [
            {
                test: /\.(js|jsx)$/,
                exclude: /node_modules/,
                use: "babel-loader"
            },
            {
                test: /\.css$/i,
                use: ["style-loader", "css-loader"],
            },
        ]
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: "./src/index.html",
            filename: "index.html",
            chunks: ["main"]
        }),
        new HtmlWebpackPlugin({
            template: "./public/runtime.html",
            filename: 'runtime.html',
            chunks: ["runtime"]
        })
    ],


    devServer: {
        static: {
            directory: path.resolve(__dirname, "dist")
        },
        port: 3000,
        hot: true,
        open: true,
        historyApiFallback: true
    }
};

